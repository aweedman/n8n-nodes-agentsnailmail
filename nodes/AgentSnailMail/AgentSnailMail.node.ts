import type { INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

export class AgentSnailMail implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AgentSnailMail',
		name: 'agentSnailMail',
		icon: { light: 'file:../../icons/agentsnailmail.svg', dark: 'file:../../icons/agentsnailmail.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Receive, scan, forward, shred, and deposit physical mail via AgentSnailMail',
		defaults: {
			name: 'AgentSnailMail',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'agentSnailMailApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.agentsnailmail.com',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Event', value: 'event' },
					{ name: 'Mail', value: 'mail' },
					{ name: 'Mailbox', value: 'mailbox' },
					{ name: 'Request', value: 'request' },
				],
				default: 'mail',
			},

			// --- MAILBOX OPERATIONS ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['mailbox'] } },
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get mailbox details',
						description: 'Return PMB, activation status, paperwork snapshot, and confirmation settings',
						routing: {
							request: { method: 'GET', url: '/v1/mailbox' },
						},
					},
				],
				default: 'get',
			},

			// --- MAIL OPERATIONS ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['mail'] } },
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get a mail item',
						routing: {
							request: { method: 'GET', url: '=/v1/mail/{{$parameter["mailId"]}}' },
						},
					},
					{
						name: 'Get Envelope Photo',
						value: 'getEnvelopePhoto',
						action: 'Get envelope photo for a mail item',
						routing: {
							request: { method: 'GET', url: '=/v1/mail/{{$parameter["mailId"]}}/envelope-photo' },
						},
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many mail items',
						routing: {
							request: { method: 'GET', url: '/v1/mail' },
						},
					},
					{
						name: 'Get Scan',
						value: 'getScan',
						action: 'Get scan for a mail item',
						routing: {
							request: { method: 'GET', url: '=/v1/mail/{{$parameter["mailId"]}}/scan' },
						},
					},
					{
						name: 'Request Check Deposit',
						value: 'requestCheckDeposit',
						action: 'Request check deposit for a mail item',
						description: 'Walk-in near 100 Pine is $10; mail-in is $5 plus postage',
						routing: {
							request: { method: 'POST', url: '=/v1/mail/{{$parameter["mailId"]}}/check-deposit' },
						},
					},
					{
						name: 'Request Envelope Photo',
						value: 'requestEnvelopePhoto',
						action: 'Request an envelope photo',
						description: 'Request an envelope photo ($3; must be requested before scanning)',
						routing: {
							request: { method: 'POST', url: '=/v1/mail/{{$parameter["mailId"]}}/envelope-photo' },
						},
					},
					{
						name: 'Request Scan',
						value: 'requestScan',
						action: 'Request a standard scan',
						description: 'Request a standard scan ($5; same business day if requested by ~3 PM PT)',
						routing: {
							request: { method: 'POST', url: '=/v1/mail/{{$parameter["mailId"]}}/scan' },
						},
					},
					{
						name: 'Request Shred',
						value: 'requestShred',
						action: 'Request free shred for a mail item',
						routing: {
							request: { method: 'POST', url: '=/v1/mail/{{$parameter["mailId"]}}/shred' },
						},
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Mail ID',
				name: 'mailId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['mail'],
						operation: [
							'get',
							'getEnvelopePhoto',
							'getScan',
							'requestCheckDeposit',
							'requestEnvelopePhoto',
							'requestScan',
							'requestShred',
						],
					},
				},
				description: 'ID of the mail item from Get Many Mail Items',
			},

			// --- REQUEST OPERATIONS ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['request'] } },
				options: [
					{
						name: 'Cancel',
						value: 'cancel',
						action: 'Cancel a pending request',
						routing: {
							request: { method: 'DELETE', url: '=/v1/requests/{{$parameter["requestId"]}}' },
						},
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get a request',
						routing: {
							request: { method: 'GET', url: '=/v1/requests/{{$parameter["requestId"]}}' },
						},
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many mail action requests',
						routing: {
							request: { method: 'GET', url: '/v1/requests' },
						},
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Request ID',
				name: 'requestId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['request'],
						operation: ['get', 'cancel'],
					},
				},
			},

			// --- EVENT OPERATIONS ---
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['event'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many events',
						routing: {
							request: { method: 'GET', url: '/v1/events' },
						},
					},
				],
				default: 'getAll',
			},
		],
	};
}