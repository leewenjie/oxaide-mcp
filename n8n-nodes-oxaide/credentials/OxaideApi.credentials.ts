import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class OxaideApi implements ICredentialType {
  name = 'oxaideApi';
  displayName = 'Oxaide Singapore KYB API';
  documentationUrl = 'https://oxaide.com/developers';
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Bearer API key from https://oxaide.com/developers (free 50-call/month sandbox available).',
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
      baseURL: 'https://oxaide.com',
      url: '/api/v1/sg/entity/196800306E',
      method: 'GET',
    },
  };
}
