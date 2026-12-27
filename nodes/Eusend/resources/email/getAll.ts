import type { INodeProperties } from 'n8n-workflow';
import { paginationFields } from '../../shared/pagination';

const showForGetMany = { resource: ['email'], operation: ['getAll'] };

export const emailGetManyDescription: INodeProperties[] = [
	...paginationFields(showForGetMany, 100),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: showForGetMany },
		options: [
			{
				displayName: 'From',
				name: 'from',
				type: 'string',
				default: '',
				placeholder: 'e.g. hello@example.com',
				description: 'Only return emails sent from this address',
				routing: { send: { type: 'query', property: 'from' } },
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'delivered',
				description: 'Only return emails with this status',
				options: [
					{ name: 'Bounced', value: 'bounced' },
					{ name: 'Canceled', value: 'canceled' },
					{ name: 'Complained', value: 'complained' },
					{ name: 'Delivered', value: 'delivered' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Queued', value: 'queued' },
					{ name: 'Scheduled', value: 'scheduled' },
					{ name: 'Sending', value: 'sending' },
					{ name: 'Sent', value: 'sent' },
					{ name: 'Suppressed', value: 'suppressed' },
				],
				routing: { send: { type: 'query', property: 'status' } },
			},
			{
				displayName: 'To',
				name: 'to',
				type: 'string',
				default: '',
				placeholder: 'e.g. nathan@example.com',
				description: 'Only return emails sent to this address',
				routing: { send: { type: 'query', property: 'to' } },
			},
		],
	},
];
