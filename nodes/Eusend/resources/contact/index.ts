import type { INodeProperties } from 'n8n-workflow';
import { audienceSelect, contactPropertiesField, contactSelect } from '../../shared/descriptions';
import { throwOnApiError } from '../../shared/errors';
import { paginationFields } from '../../shared/pagination';
import { buildContactRequest, buildContactUpdateRequest } from './buildRequest';

const showForContact = { resource: ['contact'] };
const contactsUrl = '=/audiences/{{ toPathSegment($parameter["audience"]) }}/contacts';
const contactUrl =
	'=/audiences/{{ toPathSegment($parameter["audience"]) }}/contacts/{{ toPathSegment($parameter["contact"]) }}';

const firstName: INodeProperties = {
	displayName: 'First Name',
	name: 'firstName',
	type: 'string',
	default: '',
	placeholder: 'e.g. Nathan',
};

const lastName: INodeProperties = {
	displayName: 'Last Name',
	name: 'lastName',
	type: 'string',
	default: '',
	placeholder: 'e.g. Smith',
};

export const contactDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showForContact },
		options: [
			{
				name: 'Create or Update',
				value: 'upsert',
				action: 'Create or update contact',
				description:
					'Create a new contact, or update the current one if it already exists (upsert)',
				routing: {
					request: { method: 'POST', url: contactsUrl },
					send: { preSend: [buildContactRequest] },
					output: { postReceive: [throwOnApiError] },
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete contact',
				description: 'Remove a contact from an audience permanently',
				routing: {
					request: { method: 'DELETE', url: contactUrl },
					output: {
						postReceive: [
							throwOnApiError,
							{ type: 'set', properties: { value: '={{ { "deleted": true } }}' } },
						],
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get contact',
				description: 'Retrieve a contact',
				routing: {
					request: { method: 'GET', url: contactUrl },
					output: { postReceive: [throwOnApiError] },
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many contacts',
				description: 'Retrieve a list of contacts, newest first',
				routing: {
					request: { method: 'GET', url: contactsUrl },
					output: {
						postReceive: [
							throwOnApiError,
							{ type: 'rootProperty', properties: { property: 'data' } },
						],
					},
				},
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update contact',
				description: 'Change a contact, including whether it is subscribed',
				routing: {
					request: { method: 'PATCH', url: contactUrl },
					send: { preSend: [buildContactUpdateRequest] },
					output: { postReceive: [throwOnApiError] },
				},
			},
		],
		default: 'upsert',
	},
	{ ...audienceSelect, displayOptions: { show: showForContact } },
	{
		...contactSelect,
		displayOptions: { show: { ...showForContact, operation: ['delete', 'get', 'update'] } },
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. nathan@example.com',
		displayOptions: { show: { ...showForContact, operation: ['upsert'] } },
	},
	{
		displayName:
			'If the contact already exists, any name or property you leave out here is cleared. To change only some fields, use the Update operation.',
		name: 'upsertNotice',
		type: 'notice',
		default: '',
		displayOptions: { show: { ...showForContact, operation: ['upsert'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...showForContact, operation: ['upsert'] } },
		options: [firstName, lastName, contactPropertiesField],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...showForContact, operation: ['update'] } },
		options: [
			firstName,
			lastName,
			contactPropertiesField,
			{
				displayName: 'Subscribed',
				name: 'subscribed',
				type: 'boolean',
				default: true,
				description: 'Whether the contact receives broadcasts',
			},
		],
	},
	...paginationFields({ ...showForContact, operation: ['getAll'] }, 1000),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { ...showForContact, operation: ['getAll'] } },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				placeholder: 'e.g. nathan',
				description: 'Only return contacts whose email or name contains this text',
				routing: { send: { type: 'query', property: 'search' } },
			},
			{
				displayName: 'Subscribed',
				name: 'subscribed',
				type: 'boolean',
				default: true,
				description: 'Whether to return subscribed or unsubscribed contacts',
				routing: {
					send: { type: 'query', property: 'subscribed', value: '={{ String($value) }}' },
				},
			},
		],
	},
];
