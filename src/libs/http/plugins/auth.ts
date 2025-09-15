import { HyperAPIAuthorizationError } from '@hyperapi/core';
import type { HyperAPIBunRequest } from '@hyperapi/driver-bun';
import { type Session, verifyToken } from '../../auth.js';
import type { MysqlUsers } from '../../mysql/types.js';

export type AuthContext = {
	session: Session | undefined;
	user: MysqlUsers | undefined;
};

/**
 * Parses the authentication information from the request headers.
 * @param request - The HTTP request object.
 * @returns An object containing the session and user information.
 */
export async function parseAuth(request: HyperAPIBunRequest) {
	let auth: AuthContext = {
		session: undefined,
		user: undefined,
	};

	// TODO: add variable to api modules to define if authorization needed
	// if ('auth' in ctx.module && ctx.module.auth !== ) {

	const { headers } = request;

	// TODO: get token from cookie as well
	const authorization = headers.get('Authorization');
	if (authorization !== null && authorization.startsWith('Bearer ')) {
		const token = authorization.slice(7);
		auth = await verifyToken(token);
	}

	return auth;
}

/**
 * Hook for HyperAPI module that enforces authentication.
 * @param request - HyperAPI request.
 * @returns An object containing the session and user information.
 */
export function requireAuth(request: HyperAPIBunRequest & AuthContext) {
	const { session, user } = request;
	if (!session || !user) {
		throw new HyperAPIAuthorizationError();
	}

	return {
		session,
		user,
	};
}

/**
 * Hook for HyperAPI module that disables authentication.
 * @param request - HyperAPI request.
 * @returns An empty object that removes types for session and user.
 */
export function disableAuth(request: HyperAPIBunRequest & AuthContext) {
	const { session, user } = request;
	if (session || user) {
		throw new HyperAPIAuthorizationError();
	}

	return {} as { session: never; user: never };
}
