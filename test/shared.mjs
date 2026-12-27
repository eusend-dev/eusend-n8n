import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { splitAddresses } = require('../dist/nodes/Eusend/shared/addresses.js');
const { toObject } = require('../dist/nodes/Eusend/shared/keyValue.js');
const { Eusend } = require('../dist/nodes/Eusend/Eusend.node.js');

test('splits addresses on commas', () => {
	assert.deepEqual(splitAddresses('a@example.com, b@example.com,'), [
		'a@example.com',
		'b@example.com',
	]);
});

test('accepts an array of addresses from an expression', () => {
	assert.deepEqual(splitAddresses(['a@example.com', 'b@example.com']), [
		'a@example.com',
		'b@example.com',
	]);
	assert.deepEqual(splitAddresses(undefined), []);
});

test('turns rows into an object and skips rows without a name', () => {
	assert.deepEqual(
		toObject({
			values: [{ name: 'plan', value: 12 }, { name: '', value: 'x' }, { name: 'empty' }],
		}),
		{ plan: '12', empty: '' },
	);
	assert.deepEqual(toObject({}), {});
});

test('every operation is reachable and has a request', () => {
	const operations = new Eusend().description.properties.filter((p) => p.name === 'operation');
	assert.equal(operations.length, 2);
	for (const operation of operations.flatMap((o) => o.options)) {
		assert.ok(operation.routing.request.url, operation.value);
		assert.equal(operation.routing.output.postReceive[0].name, 'throwOnApiError', operation.value);
	}
});
