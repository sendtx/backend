import { RedisXClient } from '@redis-x/client';
import { createClient } from 'redis';
import * as v from 'valibot';
import { stringToNumberSchema } from './valibot.js';

const env = v.parse(
	v.object({
		REDIS_HOST: v.pipe(v.string(), v.minLength(1)),
		REDIS_PORT: v.fallback(v.optional(stringToNumberSchema), undefined),
	}),
	process.env,
);

export const redisClient = createClient({
	socket: {
		host: env.REDIS_HOST,
		port: env.REDIS_PORT,
	},
});

await redisClient.connect();

// if (
// 	process.env.NODE_ENV === 'test' &&
// 	process.argv[1]?.endsWith('/bun/main.ts')
// ) {
// 	console.info('PURGING REDIS');
// 	await redisClient.EVAL(
// 		'local keys=redis.call("keys", "unpx:*") for i, key in ipairs(keys) do redis.call("del", key) end',
// 	);
// }

export const redisXClient = new RedisXClient(redisClient);
