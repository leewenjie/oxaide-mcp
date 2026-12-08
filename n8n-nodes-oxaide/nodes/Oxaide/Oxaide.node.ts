import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class Oxaide implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Oxaide Singapore KYB',
    name: 'oxaide',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Verify Singapore ACRA UENs, search 2.13M corporate entities, and check cached IRAS GST status via Oxaide',
    defaults: {
      name: 'Oxaide KYB',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'oxaideApi',
        required: true,
      },
    ],
    requestDefaults: {
      baseURL: 'https://oxaide.com',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    },
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Lookup Entity by UEN',
            value: 'getEntity',
            action: 'Look up a Singapore company by UEN',
            routing: {
              request: {
                method: 'GET',
                url: '=/api/v1/sg/entity/{{encodeURIComponent($parameter["uen"])}}',
              },
            },
          },
          {
            name: 'Search Companies',
            value: 'searchCompanies',
            action: 'Search Singapore ACRA register by company name',
            routing: {
              request: {
                method: 'GET',
                url: '/api/v1/sg/search',
                qs: {
                  q: '={{$parameter["query"]}}',
                  limit: '={{$parameter["limit"]}}',
                },
              },
            },
          },
          {
            name: 'Batch UEN Lookup (Paid Tiers)',
            value: 'batchLookup',
            action: 'Verify up to 50 Singapore UENs in one request',
            routing: {
              request: {
                method: 'POST',
                url: '/api/v1/sg/batch',
                body: {
                  uens: '={{$parameter["uens"].split(",").map((x) => x.trim()).filter(Boolean)}}',
                },
              },
            },
          },
        ],
        default: 'getEntity',
      },
      {
        displayName: 'Singapore UEN',
        name: 'uen',
        type: 'string',
        required: true,
        default: '196800306E',
        placeholder: '201806463W',
        displayOptions: { show: { operation: ['getEntity'] } },
        description: '9- or 10-character Singapore Unique Entity Number.',
      },
      {
        displayName: 'Company Name Query',
        name: 'query',
        type: 'string',
        required: true,
        default: '',
        placeholder: 'DBS Bank',
        displayOptions: { show: { operation: ['searchCompanies'] } },
      },
      {
        displayName: 'Limit',
        name: 'limit',
        type: 'number',
        typeOptions: { minValue: 1, maxValue: 25 },
        default: 10,
        displayOptions: { show: { operation: ['searchCompanies'] } },
      },
      {
        displayName: 'Comma-Separated UENs (max 50)',
        name: 'uens',
        type: 'string',
        required: true,
        default: '196800306E,197200078R',
        displayOptions: { show: { operation: ['batchLookup'] } },
      },
    ],
  };
}
