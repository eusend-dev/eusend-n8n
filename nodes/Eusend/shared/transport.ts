import type {
	IDataObject,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	RequestPath,
	WithRequestTarget,
} from 'n8n-workflow';
import { requestUrl } from 'n8n-workflow';

export async function eusendApiRequest<T>(
	this: ILoadOptionsFunctions,
	path: RequestPath,
	qs: IDataObject = {},
): Promise<T> {
	const options: WithRequestTarget<IHttpRequestOptions> = {
		method: 'GET',
		url: requestUrl`https://api.eusend.dev${path}`,
		qs,
		json: true,
	};
	return (await this.helpers.httpRequestWithAuthentication.call(this, 'eusendApi', options)) as T;
}
