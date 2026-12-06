import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AgentSnailMailApi implements ICredentialType {
	name = 'agentSnailMailApi';

	displayName = 'AgentSnailMail API';

	icon: Icon = { light: 'file:../icons/agentsnailmail.svg', dark: 'file:../icons/agentsnailmail.svg' };

	documentationUrl = 'https://agentsnailmail.com/docs/api';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'e.g. asm_live_...',
			description: 'Your claimed AgentSnailMail API key from claim_signup (starts with asm_live_)',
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
			baseURL: 'https://api.agentsnailmail.com',
			url: '/v1/mailbox',
			method: 'GET',
		},
	};
}
