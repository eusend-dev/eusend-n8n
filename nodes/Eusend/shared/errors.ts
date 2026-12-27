import type {
	IExecuteSingleFunctions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

/** Shows eusend's own explanation of what went wrong instead of a generic message for the status code. */
export async function throwOnApiError(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) return items;

	const body = (response.body ?? {}) as { error?: string; code?: string };
	const description =
		response.statusCode === 429 && body.code === 'RATE_LIMITED'
			? 'To send many items, add Batching under Request Options, for example 50 items per batch and 6000 ms between batches.'
			: body.code;

	throw new NodeApiError(this.getNode(), body as JsonObject, {
		message: body.error ?? `eusend answered with status ${response.statusCode}`,
		description,
		httpCode: String(response.statusCode),
	});
}
