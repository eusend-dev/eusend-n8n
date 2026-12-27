import type { IDataObject, IExecuteSingleFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { toObject } from '../../shared/keyValue';

type ContactFields = {
	firstName?: string;
	lastName?: string;
	properties?: unknown;
	subscribed?: boolean;
};

function toBody(fields: ContactFields): IDataObject {
	const body: IDataObject = {};
	if (fields.firstName !== undefined) body.first_name = fields.firstName;
	if (fields.lastName !== undefined) body.last_name = fields.lastName;
	if (fields.properties !== undefined) body.properties = toObject(fields.properties);
	if (fields.subscribed !== undefined) body.unsubscribed = !fields.subscribed;
	return body;
}

export async function buildContactRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const email = this.getNodeParameter('email') as string;
	const fields = this.getNodeParameter('additionalFields', {}) as ContactFields;
	return { ...requestOptions, body: { email, ...toBody(fields) } };
}

export async function buildContactUpdateRequest(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const fields = this.getNodeParameter('updateFields', {}) as ContactFields;
	return { ...requestOptions, body: toBody(fields) };
}
