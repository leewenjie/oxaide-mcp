# Oxaide Singapore Registry & Insolvency MCP (`@leewenjie/oxaide-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-leewenjie-oxaide-mcp-79dcadcc/badge.svg)](https://www.tensorblock.co/mcp/servers/github-leewenjie-oxaide-mcp-79dcadcc)

9-source Singapore corporate registry MCP server covering **2,138,423 ACRA entities** (15 Dec 2026 snapshot), cached IRAS GST verdicts, MAS Financial Institutions Directory licences, GLEIF LEI/BIC crosswalks, BCA contractor grades, GeBIZ government tender awards (FY21-FY26 archive S$118B+ and daily 24-category RSS), corporate OFAC/UN/UK watchlist hits, 6-digit postal cluster density, and daily **Singapore Government Gazette (eGazette) High Court insolvency alerts**.

Maintained by **Hillmere Private Limited** (Singapore, UEN `201806463W`, est. 2018).

- **Remote Hosted MCP (Zero-Auth Public Tools + OAuth 2.1):** `https://oxaide.com/mcp`
- **MCP Server Card:** https://oxaide.com/mcp/server-card
- **OpenAPI 3.1 & Free Sandbox Key (50 calls/mo, no card):** https://oxaide.com/developers
- **Live Credit Risk & Insolvency Desk:** https://oxaide.com/for/credit-risk

## Option 1: Remote Streamable HTTP (Recommended, Zero Install)

Connect directly to `https://oxaide.com/mcp` in Claude Desktop, Cursor, Windsurf, or Claude Code:

```json
{
  "mcpServers": {
    "oxaide-sg-registry": {
      "type": "http",
      "url": "https://oxaide.com/mcp"
    }
  }
}
```

Test the live zero-auth eGazette early-warning feed immediately with `curl` (no API key required):

```bash
curl -sS https://oxaide.com/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"sg_live_insolvency_alerts","arguments":{"limit":5}}}'
```

## Option 2: Local `stdio` Bridge (`npx @leewenjie/oxaide-mcp`)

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

`OXAIDE_API_KEY` is optional for the 3 public zero-auth tools (`sg_live_insolvency_alerts`, `sg_live_gebiz_awards`, `sg_business_pulse`). Issue a free 50-call/month sandbox key (no card) at https://oxaide.com/developers for single-entity and batch lookups.

## Available MCP Tools

| Tool | Auth | Description |
|---|---|---|
| `sg_live_insolvency_alerts` | **None (public)** | Daily eGazette High Court winding-up orders, applications, and provisional liquidators where ACRA still shows "Live Company", with source PDF URLs and SHA-256 hashes. |
| `sg_live_gebiz_awards` | **None (public)** | Daily 24-category Singapore government GeBIZ tender awards joined to ACRA UENs and BCA grades. |
| `sg_business_pulse` | **None (public)** | Macro Singapore corporate registry pulse across 2,138,423 ACRA entities. |
| `sg_entity_lookup` | OAuth 2.1 / API Key | Full 9-source KYB payload for any Singapore UEN (ACRA, cached IRAS GST, MAS FID, GLEIF LEI/BIC, BCA grades, GeBIZ awards, corporate watchlist hits, postal cluster, eGazette alerts). |
| `sg_entity_search` | OAuth 2.1 / API Key | Ranked company name search across 2,138,423 ACRA entities (live entities ranked first). |
| `sg_batch_lookup` | API Key (Paid) | Verify up to 50 Singapore UENs per request via `POST /api/v1/sg/batch`. |

## Pricing Overview (SGD)

| Surface | Scope | Pricing |
|---|---|---|
| **Public MCP & Web Checkers** | Live eGazette insolvency feed, daily GeBIZ awards, macro pulse, single web lookups | Free |
| **9-Source KYB Dossier** | Instant PDF + SHA-256 JSON counterparty report (`oxaide.com/tools/dossier`) | S$39 one-time |
| **Batch CSV Screening** | Upload supplier/borrower UEN CSV (`oxaide.com/tools/batch-check`) | S$25 / S$65 / S$650 one-time |
| **Developer REST API** | 50 calls/mo Sandbox free; Starter / Growth / Scale (`oxaide.com/developers`) | Free / S$69 / S$199 / S$399 per month |
| **Instant Monthly Desk CSV** | Full scored monthly Credit Risk (688 rows), CRE (464 rows), or Corporate Banking (622 rows) pack with instant post-checkout download | S$299 one-time or monthly seat |

## Benchmarks and Open Sample Data

This repository includes the `OXAIDE-SG-KYB-100` ground-truth benchmark (`benchmarks/oxaide-sg-kyb-100.json`) and SHA-256 verified December 2026 Singapore public-record anomaly samples (`samples/2026-12-17/`):

- 74 of 100 benchmark questions depend on post-November 2026 live Gazette, ACRA, BCA, or auditor transitions (capping ungrounded static LLMs at 26.0% max accuracy without live tools).
- Live Oxaide MCP verification achieved 377 ms median latency (`HTTP 200`) and 25/25 live UEN probe resolution. Full summary: https://hillmerehouse.com/data/oxaide-sg-kyb-benchmark/

## Snowflake Marketplace (6 Live Zero-ETL Data Shares)

All six shares include native Snowflake Semantic Views for Cortex Analyst and a 14-day free sample trial:

- Free Singapore Business Pulse (`GZSWZ1NDJKK2F`): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2F
- Singapore GeBIZ & BCA Procurement (`GZSWZ1NDJKK2N`, US$249/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2N
- Core Singapore ACRA Register (`GZSWZ7YDQC0`, US$299/mo): https://app.snowflake.com/marketplace/listing/GZSWZ7YDQC0
- Global LEI & Sanctions Graph, 3.39M LEIs (`GZSWZ1NDJKKIV`, US$299/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKKIV
- APAC Corporate Register, 11.22M entities (`GZSWZ1NDJKKJ0`, US$599/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKKJ0
- 10-View Institutional SG KYB Graph (`GZSWZ1NDJKK2J`, US$799/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2J

## License & Provenance

MIT License. Public register provenance: ACRA & GeBIZ via data.gov.sg (Singapore Open Data Licence v1.0), Singapore Government Gazette (`egazette.gov.sg`), BCA Contractors Registration System, MAS Financial Institutions Directory, GLEIF, and IRAS GST Register. Research, not legal or financial advice; confirm statutory filings directly on BizFile/IRAS.
