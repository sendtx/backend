import * as v from 'valibot';

export const envNumberSchema = v.pipe(
	v.string(),
	v.minLength(1),
	v.transform((value) => Number.parseInt(value)),
	v.number(),
);
