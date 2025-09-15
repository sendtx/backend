import { HyperAPIError } from '@hyperapi/core';

// User errors
export class HyperAPIUserEmailTakenError extends HyperAPIError {
	override code = 1101;
	override description = 'Email is already taken';
	override httpStatus = 409; // Conflict
}
