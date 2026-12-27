type KeyValuePair = { name?: string; value?: unknown };

/** Turns a fixed collection of name and value rows into an object, skipping rows without a name. */
export function toObject(collection: unknown): Record<string, string> {
	const pairs = (collection as { values?: KeyValuePair[] } | undefined)?.values ?? [];
	return Object.fromEntries(
		pairs.filter((pair) => pair.name).map((pair) => [pair.name, String(pair.value ?? '')]),
	);
}
