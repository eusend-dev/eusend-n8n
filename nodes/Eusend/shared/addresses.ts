export function splitAddresses(value: unknown): string[] {
	if (Array.isArray(value)) return value.flatMap(splitAddresses);
	if (typeof value !== 'string') return [];
	return value
		.split(',')
		.map((address) => address.trim())
		.filter(Boolean);
}
