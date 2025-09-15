const ALGORITHM = 'argon2id';

/**
 * Hashes password.
 * @param password - Password to hash.
 * @returns - Hash.
 */
export function hashPassword(password: string) {
	return Bun.password.hash(password, {
		algorithm: ALGORITHM,
	});
}

/**
 * Verifies password.
 * @param password - Password to verify.
 * @param hash - Password hash.
 * @returns - `true` if the password matches, `false` otherwise.
 */
export function verifyPassword(password: string, hash: string) {
	return Bun.password.verify(password, hash, ALGORITHM);
}
