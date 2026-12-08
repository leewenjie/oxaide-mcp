# Oxaide MCP Server (`@leewenjie/oxaide-mcp`)

Zero-dependency stdio Model Context Protocol (MCP) server for **Singapore ACRA corporate entity lookups, name search, batch KYB verification, and cached IRAS GST registration verdicts** across **2,131,548 Singapore entities**.

Maintained by **Hillmere Private Limited** (Singapore, UEN `201806463W`, est. 2018).

- **API Docs & Instant Free Sandbox Key (50 calls/mo, no card):** https://oxaide.com/developers
- **Free Web Checkers:** https://oxaide.com/tools/uen-check | https://oxaide.com/tools/gst-check | https://oxaide.com/tools/batch-check
- **Institutional 5-Source Dataset (`OXAIDE_DATA` v2, Parquet / Snowflake):** https://hillmerehouse.com/data/oxaide-sg-kyb/

## Quick Start (Claude Desktop / Cursor / Windsurf)

1. Get a free sandbox key (`50 calls/month`, no credit card) at https://oxaide.com/developers.
2. Add the MCP server to your client config:

```json
{
  "mcpServers": {
    "oxaide": {
      "command": "npx",
      "args": ["-y", "@leewenjie/oxaide-mcp"],
      "env": {
        "OXAIDE_API_KEY": "ox_live_YOUR_KEY"
      }
    }
  }
}
```

## Available MCP Tools

| Tool | Underlying Endpoint | Description |
|---|---|---|
| `sg_entity_lookup` | `GET /api/v1/sg/entity/:uen` | Normalized ACRA entity record (name, UEN, status, entity type, incorporation date, SSIC) plus cached IRAS GST verdict (`true` / `false` / `null`). |
| `sg_company_search` | `GET /api/v1/sg/search?q=&limit=` | Search 2.13M Singapore entities by registered name (live entities ranked first, up to 25 results). |
| `sg_batch_lookup` | `POST /api/v1/sg/batch` | Verify up to 50 Singapore UENs in one request (Starter, Growth, or Scale plans). |

## API Plans vs Institutional Bulk Dataset

| Tier | Surface | Scope | Pricing |
|---|---|---|---|
| **Sandbox** | REST API / MCP | 50 calls/month, single lookup + search | Free (no card) |
| **Starter / Growth / Scale** | REST API / MCP | 2,500 / 15,000 / 50,000 calls/month + batch (50/call) + Scale change webhooks | US$49 / US$149 / US$299 per month |
| **Bulk CSV Tool** | Web (`oxaide.com/tools/batch-check`) | One-time supplier list verification (up to 500 or 2,500 UENs) | US$19 / US$49 one-time |
| **OXAIDE_DATA v2** | Hillmere (`hillmerehouse.com/data/oxaide-sg-kyb/`) | Full 2.13M ACRA + 14,595 GLEIF LEIs + 24,014 BCA contractors + 18,464 GeBIZ awards + OFAC/UN/UK FCDO watchlist screening (monthly Apache Parquet & Snowflake delivery) | Enterprise license (US$1,499 to US$3,500/month) |

## GST Semantics

- `gst_registered: true` means the cached IRAS verdict confirms GST registration.
- `gst_registered: false` means the cached IRAS verdict confirms the UEN is not on the GST register.
- `gst_registered: null` means no verdict has been cached yet (unknown, never interpret as unregistered).

## License & Provenance

MIT License. Public register provenance: ACRA & GeBIZ via data.gov.sg (Singapore Open Data Licence v1.0) and IRAS GST Register. Research, not advice; confirm statutory filings directly on BizFile/IRAS.
