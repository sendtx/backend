import { HyperAPIAuthorizationError } from '@hyperapi/core';
import * as v from 'valibot';
import { verifyPassword } from '../../libs/auth/password.js';
import { createSession } from '../../libs/auth.js';
import { disableAuth } from '../../libs/http/plugins/auth.js';
import { valibot } from '../../libs/http/plugins/valibot.js';
import { hyperApi } from '../../libs/http.js';
import type { MysqlUsers } from '../../libs/mysql/types.js';
import { sql } from '../../libs/mysql.js';

export default hyperApi
	.module()
	.use(disableAuth)
	.use(
		valibot(
			v.strictObject({
				email: v.pipe(v.string(), v.email()),
				password: v.pipe(v.string(), v.minLength(20), v.maxLength(100)),
			}),
		),
	)
	.action(async (request) => {
		// TODO: support captcha

		const [user] = await sql<MysqlUsers[]>`
			SELECT * FROM users WHERE email = ${request.args.email};
		`;

		if (!user) {
			throw new HyperAPIAuthorizationError();
		}

		const is_password_correct = await verifyPassword(
			request.args.password,
			user.password_hash,
		);
		if (!is_password_correct) {
			throw new HyperAPIAuthorizationError();
		}

		const session = await createSession({
			user_id: user.user_id,
		});

		// TODO: set token as cookie

		return {
			user_id: user.user_id,
			token: session.token,
		};
	});
