import * as v from 'valibot';

export const stringToNumberSchema = v.pipe(
	v.string(),
	v.minLength(1),
	v.transform((value) => Number.parseInt(value)),
	v.number(),
);
