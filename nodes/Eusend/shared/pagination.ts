import type {
	DeclarativeRestApiSettings,
	IDisplayOptions,
	IExecutePaginationFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

/** The cursor for the next page is the ID of the last item on this one. */
function fetchAllPages(pageSize: number) {
	return async function (
		this: IExecutePaginationFunctions,
		request: DeclarativeRestApiSettings.ResultOptions,
	): Promise<INodeExecutionData[]> {
		const items: INodeExecutionData[] = [];
		let page: INodeExecutionData[];
		do {
			const cursor = items.at(-1)?.json.id;
			page = await this.makeRoutingRequest({
				...request,
				options: { ...request.options, qs: { ...request.options.qs, ...(cursor && { cursor }) } },
			});
			items.push(...page);
		} while (page.length === pageSize);
		return items;
	};
}

/** Return All and Limit for an endpoint that pages with `cursor`. */
export function paginationFields(
	show: NonNullable<IDisplayOptions['show']>,
	pageSize: number,
): INodeProperties[] {
	return [
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			displayOptions: { show },
			default: false,
			description: 'Whether to return all results or only up to a given limit',
			routing: {
				send: {
					paginate: '={{ $value }}',
					type: 'query',
					property: 'limit',
					value: String(pageSize),
				},
				operations: { pagination: fetchAllPages(pageSize) },
			},
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			displayOptions: { show: { ...show, returnAll: [false] } },
			typeOptions: { minValue: 1, maxValue: pageSize },
			default: 50,
			description: 'Max number of results to return',
			routing: { send: { type: 'query', property: 'limit' } },
		},
	];
}
