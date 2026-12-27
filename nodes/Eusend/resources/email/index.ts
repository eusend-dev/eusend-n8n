import type { INodeProperties } from 'n8n-workflow';
import { throwOnApiError } from '../../shared/errors';
import { buildSendRequest, simplifyEmail } from './buildRequest';
import { emailGetManyDescription } from './getAll';
import { emailSendDescription } from './send';

const showForEmail = { resource: ['email'] };

export const emailDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showForEmail },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				action: 'Cancel scheduled email',
				description: 'Cancel an email that is scheduled and not sent yet',
				routing: {
					request: {
						method: 'POST',
						url: '=/emails/{{ toPathSegment($parameter.emailId) }}/cancel',
					},
					output: { postReceive: [throwOnApiError] },
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get email',
				description: 'Retrieve an email and its delivery status',
				routing: {
					request: {
						method: 'GET',
						url: '=/emails/{{ toPathSegment($parameter.emailId) }}',
					},
					output: { postReceive: [throwOnApiError, simplifyEmail] },
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many emails',
				description: 'Retrieve a list of emails, newest first',
				routing: {
					request: { method: 'GET', url: '/emails' },
					output: {
						postReceive: [
							throwOnApiError,
							{ type: 'rootProperty', properties: { property: 'data' } },
						],
					},
				},
			},
			{
				name: 'Send',
				value: 'send',
				action: 'Send email',
				description: 'Send an email now or schedule it for later',
				routing: {
					request: { method: 'POST', url: '/emails' },
					send: { preSend: [buildSendRequest] },
					output: { postReceive: [throwOnApiError] },
				},
			},
		],
		default: 'send',
	},
	{
		displayName: 'Email ID',
		name: 'emailId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 3f2b8c1e-9d4a-4c6b-8a57-1e0f9b7d2c34',
		description: 'The ID returned when the email was sent',
		displayOptions: { show: { ...showForEmail, operation: ['cancel', 'get'] } },
	},
	{
		displayName: 'Simplify',
		name: 'simplify',
		type: 'boolean',
		default: true,
		description: 'Whether to return a simplified version of the response instead of the raw data',
		displayOptions: { show: { ...showForEmail, operation: ['get'] } },
	},
	...emailSendDescription,
	...emailGetManyDescription,
];
