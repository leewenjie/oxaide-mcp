# Oxaide MCP

Stdio and HTTP Model Context Protocol connector for [Oxaide](https://oxaide.com), a Singapore public-register corporate data platform operated by [Hillmere Private Limited](https://hillmerehouse.com) (Singapore, UEN `201806463W`, est. 2018).

Oxaide indexes 2.13M Singapore ACRA entities alongside IRAS GST registration status, GeBIZ government contract awards, and BCA contractor records, refreshed on an automated monthly schedule with source-date provenance.

## Endpoints

- MCP endpoint: `https://oxaide.com/mcp`
- Server card: `https://oxaide.com/mcp/server-card`
- Catalog: `https://oxaide.com/.well-known/ai-catalog.json`
- Developer documentation: `https://oxaide.com/developers`
- Contact: `enquiries@hillmerehouse.com`

## Usage

```json
{ "mcpServers": { "oxaide": { "url": "https://oxaide.com/mcp" } } }
```

Stdio bridge: `npx -y @leewenjie/oxaide-mcp`

<!-- mcp-name: io.github.leewenjie/oxaide -->
