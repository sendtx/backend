import type { MysqlUsers } from './mysql/types.js';
import { sql } from './mysql.js';

/**
 * Returns user from a database.
 * @param user_id -
 * @returns User or undefined if user does not exists.
 */
export async function getUser(
	user_id: MysqlUsers['user_id'],
): Promise<MysqlUsers | undefined> {
	const [user] = await sql<MysqlUsers[]>`
		SELECT * FROM users WHERE user_id = ${user_id};
	`;

	return user;
}
