// import { mysql } from '@kirick/mysql';
import { SQL } from 'bun';
import * as v from 'valibot';
import { envNumberSchema } from './valibot.js';

const env = v.parse(
	v.object({
		MYSQL_HOST: v.pipe(v.string(), v.minLength(1)),
		MYSQL_PORT: v.fallback(v.optional(envNumberSchema), undefined),
		MYSQL_USER: v.pipe(v.string(), v.minLength(1)),
		MYSQL_PASSWORD: v.pipe(v.string(), v.minLength(1)),
		MYSQL_CONNECTION_LIMIT: v.fallback(envNumberSchema, 3),
	}),
	Bun.env,
);

export const sql = new SQL({
	adapter: 'mysql',
	// connect
	hostname: env.MYSQL_HOST,
	port: env.MYSQL_PORT,
	database: 'sendtx',
	username: env.MYSQL_USER,
	password: env.MYSQL_PASSWORD,
	// pool
	max: env.MYSQL_CONNECTION_LIMIT,
});

// force connection
await sql`SELECT 1;`;

// export const mysqlClient = mysql({
// 	host: env.MYSQL_HOST,
// 	port: env.MYSQL_PORT,
// 	database: 'sendtx',
// 	user: env.MYSQL_USER,
// 	password: env.MYSQL_PASSWORD,
// 	connectionLimit: env.MYSQL_CONNECTION_LIMIT,
// 	supportBigNumbers: true,
// 	bigNumberStrings: true,
// });

interface MySQLError extends Error {
	errno: number;
	sqlState: string;
	code: string;
}

/**
 * Checks if an error is a MySQLError.
 * @param error The error to check.
 * @returns True if the error is a MySQLError, false otherwise.
 */
export function isMySqlError(error: unknown): error is MySQLError {
	return (
		error instanceof Error &&
		'errno' in error &&
		typeof error.errno === 'number' &&
		'sqlState' in error &&
		typeof error.sqlState === 'string' &&
		'code' in error &&
		typeof error.code === 'string'
	);
}
