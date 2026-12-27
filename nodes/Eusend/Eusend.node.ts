import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { getAudiences, getContacts, getTemplates } from './listSearch';
import { contactDescription } from './resources/contact';
import { emailDescription } from './resources/email';

export class Eusend implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'eusend',
		name: 'eusend',
		icon: { light: 'file:../../icons/eusend.svg', dark: 'file:../../icons/eusend.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Send emails and manage contacts with eusend',
		defaults: { name: 'eusend' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'eusendApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.eusend.dev',
			ignoreHttpStatusErrors: true,
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Contact', value: 'contact' },
					{ name: 'Email', value: 'email' },
				],
				default: 'email',
			},
			...emailDescription,
			...contactDescription,
		],
	};

	methods = { listSearch: { getAudiences, getContacts, getTemplates } };
}
