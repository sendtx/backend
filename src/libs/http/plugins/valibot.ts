import { HyperAPIInvalidParametersError } from '@hyperapi/core';
import type { HyperAPIRequest } from '@hyperapi/core/dev';
import * as v from 'valibot';

/**
 * Validate request arguments using Valibot.
 * @param schema - The Valibot schema to validate against.
 * @returns A middleware function that validates the request arguments.
 */
export function valibot<S extends Parameters<typeof v.parse>[0]>(schema: S) {
	return (request: HyperAPIRequest) => {
		const result = v.safeParse(schema, request.args);
		if (result.success) {
			return { args: result.output };
		}

		throw new HyperAPIInvalidParametersError();
	};
}
