import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class EusendApi implements ICredentialType {
	name = 'eusendApi';

	displayName = 'Eusend API';

	icon: Icon = { light: 'file:../icons/eusend.svg', dark: 'file:../icons/eusend.dark.svg' };

	documentationUrl = 'https://eusend.dev/docs/integrations/n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			placeholder: 'e.g. eu_live_...',
			description:
				'Create a key under API keys in the eusend dashboard. Use a full-access key to work with contacts and read emails.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.eusend.dev',
			url: '/domains',
			method: 'GET',
		},
		rules: [
			{
				type: 'responseCode',
				properties: {
					value: 403,
					message:
						'This key only has sending access. It can send emails, but contacts and reading emails need a full-access key.',
				},
			},
		],
	};
}
