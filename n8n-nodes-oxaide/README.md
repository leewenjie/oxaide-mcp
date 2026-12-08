# n8n-nodes-oxaide

Official n8n community node for **Oxaide Singapore KYB** (`https://oxaide.com/developers`), built by Hillmere Private Limited (Singapore, UEN 201806463W).

## Supported Operations
- **Lookup Entity by UEN** (`GET /api/v1/sg/entity/:uen`): ACRA registered name, status, entity type, incorporation date, and cached IRAS GST registration status.
- **Search Companies** (`GET /api/v1/sg/search?q=...&limit=...`): Ranked search across 2.13M Singapore ACRA entities (live entities prioritized).
- **Batch UEN Lookup** (`POST /api/v1/sg/batch`): Verify up to 50 Singapore UENs in a single request (paid API tiers).

## Credentials
Create a free 50-call/month sandbox API key (no card required) at `https://oxaide.com/developers#sandbox` and paste it into the **Oxaide Singapore KYB API** credential in n8n.

## Publishing Note
This package follows the declarative `n8nNodesApiVersion: 1` community-node specification (`n8n-community-node-package`) and is ready for `npm publish` + n8n Verified Community Node review.
