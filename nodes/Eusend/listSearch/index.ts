import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import { eusendApiRequest } from '../shared/transport';

type NamedItem = { id: string; name: string };
type Contact = { id: string; email: string };

function toResults(items: NamedItem[], filter?: string): INodeListSearchResult {
	const term = filter?.toLowerCase();
	return {
		results: items
			.filter((item) => !term || item.name.toLowerCase().includes(term))
			.map((item) => ({ name: item.name, value: item.id })),
	};
}

export async function getAudiences(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const { data } = (await eusendApiRequest.call(this, requestPath`/audiences`)) as {
		data: NamedItem[];
	};
	return toResults(data, filter);
}

export async function getTemplates(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const { data } = (await eusendApiRequest.call(this, requestPath`/templates`)) as {
		data: NamedItem[];
	};
	return toResults(data, filter);
}

export async function getContacts(
	this: ILoadOptionsFunctions,
	filter?: string,
	paginationToken?: string,
): Promise<INodeListSearchResult> {
	const audience = this.getCurrentNodeParameter('audience', { extractValue: true }) as string;
	if (!audience) return { results: [] };

	const { data, nextCursor } = (await eusendApiRequest.call(
		this,
		requestPath`/audiences/${audience}/contacts`,
		{
			limit: 100,
			...(filter && { search: filter }),
			...(paginationToken && { cursor: paginationToken }),
		},
	)) as { data: Contact[]; nextCursor: string | null };

	return {
		results: data.map((contact) => ({ name: contact.email, value: contact.id })),
		paginationToken: nextCursor ?? undefined,
	};
}
