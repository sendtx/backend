import { HyperAPIAuthorizationError } from '@hyperapi/core';
import { SnowflakeFactory } from '@kirick/snowflake';
import { EcwtFactory } from 'ecwt';
import { LRUCache } from 'lru-cache';
import * as v from 'valibot';
import type { MysqlUsers } from './mysql/types.js';
import { redisClient } from './redis.js';
import { getUser } from './users.js';

const snowflakeFactory = new SnowflakeFactory({
	server_id: 0,
	worker_id: 0,
});

const env = v.parse(
	v.object({
		ECWT_AUTH_KEY: v.pipe(v.string(), v.length(88), v.base64()),
	}),
	Bun.env,
);

export const ecwtAuthFactory = new EcwtFactory({
	snowflakeFactory,
	lruCache: new LRUCache({
		max: 1000, // maximum of 1000 items
		ttl: 60 * 60 * 1000, // 1 hour
	}),
	redisClient,
	options: {
		namespace: 'auth',
		key: Buffer.from(env.ECWT_AUTH_KEY, 'base64'),
		validator: v.parser(
			v.strictObject({
				user_id: v.string(),
			}),
		),
		senml_key_map: {
			user_id: 0,
		},
	},
});
export type EcwtAuth = typeof ecwtAuthFactory extends EcwtFactory<infer D>
	? D
	: never;

export type Session = {
	session_id: string;
	user_id: MysqlUsers['user_id'];
	token: string;
	expires_at: number;
};

/**
 * Creates user session.
 * @param data - Token data.
 * @returns - Session.
 */
export async function createSession(data: EcwtAuth): Promise<Session> {
	const ecwt = await ecwtAuthFactory.create(data, {
		ttl: 60 * 60, // 1 hour,
	});

	return {
		session_id: ecwt.id,
		user_id: data.user_id,
		token: ecwt.token,
		expires_at: ecwt.ts_expired!,
	};
}

/**
 * Returns session by token.
 * @param token - Token string.
 * @returns - Session and user.
 */
export async function verifyToken(token: string): Promise<{
	session: Session;
	user: MysqlUsers;
}> {
	const result = await ecwtAuthFactory.safeVerify(token);

	if (!result.success) {
		throw new HyperAPIAuthorizationError();
	}

	const { ecwt } = result;
	const { user_id } = ecwt.data;

	const user = await getUser(user_id);
	if (!user) {
		throw new HyperAPIAuthorizationError();
	}

	return {
		session: {
			session_id: ecwt.id,
			token,
			user_id,
			expires_at: ecwt.ts_expired!,
		},
		user,
	};
}
