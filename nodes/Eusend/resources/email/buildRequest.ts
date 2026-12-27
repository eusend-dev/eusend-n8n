import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
} from 'n8n-workflow';
import { splitAddresses } from '../../shared/addresses';
import { toObject } from '../../shared/keyValue';

type SendOptions = {
	attachments?: string;
	bcc?: string;
	cc?: string;
	idempotencyKey?: string;
	replyTo?: string;
	scheduledAt?: string;
	tags?: unknown;
	trackClicks?: boolean;
	trackOpens?: boolean;
};

export async function buildSendRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const contentType = this.getNodeParameter('contentType') as string;
	const options = this.getNodeParameter('options', {}) as SendOptions;

	const body: IDataObject = {
		from: this.getNodeParameter('from') as string,
		to: splitAddresses(this.getNodeParameter('to')),
	};

	const subject = this.getNodeParameter('subject', '') as string;
	if (subject) body.subject = subject;

	if (contentType === 'template') {
		body.template_id = this.getNodeParameter('template', '', { extractValue: true }) as string;
		const variables = toObject(this.getNodeParameter('variables', {}));
		if (Object.keys(variables).length) body.variables = variables;
	}
	if (contentType === 'html' || contentType === 'both') {
		body.html = this.getNodeParameter('html') as string;
	}
	if (contentType === 'text' || contentType === 'both') {
		body.text = this.getNodeParameter('text') as string;
	}

	for (const [field, value] of [
		['cc', options.cc],
		['bcc', options.bcc],
		['reply_to', options.replyTo],
	] as const) {
		const addresses = splitAddresses(value);
		if (addresses.length) body[field] = addresses;
	}

	const tags = toObject(options.tags);
	if (Object.keys(tags).length) body.tags = tags;
	if (options.scheduledAt) body.scheduled_at = options.scheduledAt;
	if (options.trackOpens !== undefined) body.track_opens = options.trackOpens;
	if (options.trackClicks !== undefined) body.track_clicks = options.trackClicks;

	const binaryFields = (options.attachments ?? '')
		.split(',')
		.map((field) => field.trim())
		.filter(Boolean);
	if (binaryFields.length) {
		body.attachments = await Promise.all(
			binaryFields.map(async (field) => {
				const file = this.helpers.assertBinaryData(field);
				const content = await this.helpers.getBinaryDataBuffer(field);
				return {
					filename: file.fileName ?? field,
					content: content.toString('base64'),
					content_type: file.mimeType,
				};
			}),
		);
	}

	const headers = { ...requestOptions.headers };
	if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

	return { ...requestOptions, headers, body };
}

export async function simplifyEmail(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	if (!this.getNodeParameter('simplify', true)) return items;

	return items.map((item) => {
		const { id, status, from, to, cc, subject, tags, scheduledAt, createdAt } = item.json;
		return {
			...item,
			json: { id, status, from, to, cc, subject, tags, scheduledAt, createdAt },
		};
	});
}
