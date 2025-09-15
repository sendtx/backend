import * as v from 'valibot';
import { HyperAPIUserEmailTakenError } from '../../libs/api-errors.js';
import { hashPassword } from '../../libs/auth/password.js';
import { createSession } from '../../libs/auth.js';
import { disableAuth } from '../../libs/http/plugins/auth.js';
import { valibot } from '../../libs/http/plugins/valibot.js';
import { hyperApi } from '../../libs/http.js';
import type { MysqlUsers } from '../../libs/mysql/types.js';
import { isMySqlError, sql } from '../../libs/mysql.js';

export default hyperApi
	.module()
	.use(disableAuth)
	.use(
		valibot(
			v.strictObject({
				name: v.pipe(v.string(), v.minLength(2), v.maxLength(32)),
				email: v.pipe(v.string(), v.email()),
				password: v.pipe(v.string(), v.minLength(20), v.maxLength(100)),
			}),
		),
	)
	.action(async (request) => {
		// TODO: catch duplicate row error
		// TODO: support captcha

		try {
			await sql`
				INSERT INTO users ${sql({
					name: request.args.name,
					email: request.args.email,
					password_hash: await hashPassword(request.args.password),
				})};
			`;
		} catch (error) {
			// error.code === 'ER_DUP_ENTRY'
			if (
				isMySqlError(error) &&
				// FIXME: bun does not return correct error code
				error.message.includes('Duplicate entry') &&
				error.message.includes("for key 'email'")
			) {
				throw new HyperAPIUserEmailTakenError();
			}

			throw error;
		}

		const [user] = await sql<MysqlUsers[]>`
			SELECT * FROM users WHERE email = ${request.args.email};
		`;

		if (!user) {
			throw new Error('Invalid state: user added to table does not exists.');
		}

		const session = await createSession({
			user_id: user.user_id,
		});

		return {
			user_id: user.user_id,
			token: session.token,
		};
	});
