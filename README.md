# Oxaide APAC & US Regulatory Filings + Singapore Registry MCP (`@leewenjie/oxaide-mcp`)

Zero-PII institutional **APAC & US regulatory filings** and **9-source Singapore corporate registry** MCP server (`v2.8.6`, 16 live tools: 14 zero-auth public lookup tools + 2 OAuth 2.1) covering 7-market APAC public-company filings (JPX, HK SFC, India NSE Reg 30 PDFs, Korea DART, Taiwan MOPS, AU ASIC/ASX, SG ACRA/eGazette), US SEC 8-K/10-K filings (including 8-K corporate distress alerts), APAC corporate enforcement screening, and **2,138,423 Singapore ACRA entities**.

Maintained by **Hillmere Private Limited** (Singapore, UEN `201806463W`, est. 2018).

- **Remote Hosted MCP (14 Zero-Auth Preview Tools + OAuth 2.1):** https://oxaide.com/mcp
- **MCP Server Card (`v2.8.0`):** https://oxaide.com/mcp/server-card
- **Claude Connectors & Claude Code Plugin:** Live in Claude Directory (`https://oxaide.com/mcp`) and installable via `.claude-plugin/plugin.json` (`/plugin marketplace add leewenjie/oxaide-mcp`)
- **OpenAI ChatGPT / Codex Plugin Bundle:** `openai-plugin/` (`plugin.json`, `mcp.json`, `skills/`)
- **Direct USD Private Offer & 16 Snowflake Shares:** https://hillmerehouse.com/snowflake/private-offer-order/ | https://hillmerehouse.com/products/
- **OpenAPI 3.1 & Free Sandbox Key (50 calls/mo, no card):** https://oxaide.com/developers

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

`OXAIDE_API_KEY` is optional for all 14 zero-auth public lookup tools (proxied transparently to `https://oxaide.com/mcp` by `v2.8.6`). Issue a free 50-call/month sandbox key (no card) at https://oxaide.com/developers for authenticated single-entity (`sg_entity_lookup`, `sg_entity_search`) lookups.

## Available MCP Tools

The hosted server at https://oxaide.com/mcp and the `v2.8.6` `stdio` bridge serve all 16 live read-only tools: 14 zero-auth public lookup tools (up to 15 rows per query, covering 4 Singapore, 3 Pan-APAC / Australia, and 7 United States datasets) and 2 authenticated OAuth 2.1 / API-key Singapore entity tools. Full multi-year archives (8 to 17 years depending on dataset) are documented at https://oxaide.com/developers and https://hillmerehouse.com/products/.

| Tool | Auth | Description |
|---|---|---|
| `apac_alpha_signals` | **None (public)** | 7-market APAC public-company institutional alpha feed (JP, KR, HK, IN, TW, AU, SG): Japan JPX short crowding, HK SFC short interest, India NSE Reg 30 order wins & risk alerts with official PDF URLs, Taiwan MOPS AI supply-chain monthly revenue, and Pan-APAC government contract orderbooks mapped to listed tickers (Snowflake Listing `GZSWZ1NDJKQQ1`). |
| `apac_enforcement_screen` | **None (public)** | APAC & multilateral corporate enforcement screener (5,414 zero-PII records): World Bank/MDB Cross-Debarred Firms, SG MAS Investor Alert List, HK SFC Alert List, and AU ASIC Banned Organisations. |
| `au_asic_licensee_check` | **None (public)** | Australia ASIC corporate Financial Services (AFS) & Credit licensee register check (10,418 zero-PII corporate licensees, CC BY 3.0 AU). |
| `sg_live_insolvency_alerts` | **None (public)** | Daily eGazette High Court winding-up orders, applications, and provisional liquidators where ACRA still shows "Live Company", with source PDF URLs and SHA-256 hashes. |
| `sg_live_gebiz_awards` | **None (public)** | Daily 24-category Singapore government GeBIZ tender awards joined to ACRA UENs and BCA grades. |
| `sg_business_pulse` | **None (public)** | Macro Singapore corporate registry pulse across 2,138,423 ACRA entities. |
| `sg_company_register_changes` | **None (public)** | Longitudinal monthly ACRA company register diffs (new incorporations, status deteriorations, struck-off entities, postal/SSIC shifts). |
| `us_sofr_covenants` | **None (public)** | US SEC Form 8-K corporate credit agreements with SOFR spread grids, max leverage maintenance covenants, lead agent banks, GLEIF LEIs, and verbatim SEC quotes. |
| `us_sec_8k_distress` | **None (public)** | Verified US SEC Form 8-K corporate distress disclosures across 14,667 events and 5,289 issuers (Items 1.03 Bankruptcy, 2.04 Debt Default, 3.01 Delisting Notice, 4.01 Auditor Change, 4.02 Restatement) with 180-day multi-distress chains. |
| `us_datacenter_power` | **None (public)** | Canonical, deduplicated US SEC AI data-centre power commitments, MW leases, and PPAs (currently on source-audit hold pending fresh blind-holdout verification). |
| `us_bdc_private_credit_marks` | **None (public)** | US SEC Inline XBRL BDC Schedule of Investments loan marks across 34 BDCs (currently on source-audit hold pending fresh blind-holdout verification). |
| `us_alpha_signals` | **None (public)** | Cross-dataset US institutional alpha brief: FDIC Q3 2026 dual-stress regional bank exposure, stressed 8-K credit plus 10-K tariff overlap, M&A antitrust break-fee risk, and >=50% single-customer revenue cliffs. |
| `us_ma_break_fees` | **None (public)** | Canonical, deduplicated US SEC Form 8-K M&A merger agreements with company termination fees, parent reverse termination fees, drop-dead dates, regulatory risk tiers, and verbatim SEC quotes. |
| `us_supply_chain_tariff` | **None (public)** | US SEC 10-K major-customer (>10%) supply-chain concentration graph with China/Taiwan tariff risk ratings, >=50% single-customer revenue cliff flags, and credit-facility overlap. |
| `sg_entity_lookup` | OAuth 2.1 / API Key | Full 9-source KYB payload for any Singapore UEN (ACRA, cached IRAS GST, MAS FID, GLEIF LEI/BIC, BCA grades, GeBIZ awards, corporate watchlist hits, postal cluster, eGazette alerts). |
| `sg_entity_search` | OAuth 2.1 / API Key | Ranked company name search across 2,138,423 ACRA entities (live entities ranked first). |
| `sg_batch_lookup` | API Key (Paid) | Verify up to 50 Singapore UENs per request via `POST /api/v1/sg/batch`. |

## Pricing Overview (SGD)

| Surface | Scope | Pricing |
|---|---|---|
| **Public MCP & Web Checkers** | Live eGazette insolvency feed, daily GeBIZ awards, macro pulse, single web lookups | Free |
| **9-Source KYB Dossier** | Instant PDF + SHA-256 JSON counterparty report (`oxaide.com/tools/dossier`) | S$39 one-time |
| **Batch CSV Screening** | Upload supplier/borrower UEN CSV (`oxaide.com/tools/batch-check`) | S$25 / S$65 / S$650 one-time |
| **Developer REST API** | 50 calls/mo Sandbox free; Starter / Growth / Scale / Business (`oxaide.com/developers`) | Free / USD 49 (S$69) / USD 149 (S$199) / USD 299 (S$399) / USD 750 per month |
| **Instant Monthly Desk CSV** | Full scored monthly Credit Risk (688 rows), CRE (464 rows), or Corporate Banking (622 rows) pack with instant post-checkout download | S$299 one-time or monthly seat |

## Benchmarks and Open Sample Data

This repository includes the `OXAIDE-SG-KYB-100` ground-truth benchmark (`benchmarks/oxaide-sg-kyb-100.json`) and SHA-256 verified December 2026 Singapore public-record anomaly samples (`samples/2026-12-17/`):

- 74 of 100 benchmark questions depend on post-November 2026 live Gazette, ACRA, BCA, or auditor transitions (capping ungrounded static LLMs at 26.0% max accuracy without live tools).
- Live Oxaide MCP verification achieved 377 ms median latency (`HTTP 200`) and 25/25 live UEN probe resolution. Full summary: https://hillmerehouse.com/data/oxaide-sg-kyb-benchmark/

## Snowflake Marketplace (16 Published Listings) & Direct USD Delivery

All 16 published listings include native Snowflake Semantic Views for Cortex Analyst (catalogue: https://hillmerehouse.com/products/, Direct USD Private Offer: https://hillmerehouse.com/snowflake/private-offer-order/):

- 7-Market APAC Public-Company Filings (`GZSWZ1NDJKQQ1`, institutional single-desk from US$36,000/yr): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKQQ1

- Free Singapore Business Pulse (`GZSWZ1NDJKK2F`): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2F
- Free US Banking & Private Capital Macro Pulse (`GZSWZ1NDJKLO4`): https://hillmerehouse.com/data/oxaide-us-pulse/
- Singapore GeBIZ & BCA Procurement (`GZSWZ1NDJKK2N`, US$249/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2N
- Core Singapore ACRA Register (`GZSWZ7YDQC0`, US$299/mo): https://app.snowflake.com/marketplace/listing/GZSWZ7YDQC0 (sample: https://oxaide.com/data/singapore-company-register-changes)
- Global LEI & Sanctions Graph, 3.39M LEIs (`GZSWZ1NDJKKIV`, US$299/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKKIV (docs: https://hillmerehouse.com/data/oxaide-global-lei/)
- APAC Corporate Register, 11.22M entities (`GZSWZ1NDJKKJ0`, US$599/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKKJ0 (sample: https://oxaide.com/data/apac-corporate-register)
- 10-View Institutional SG KYB Graph (`GZSWZ1NDJKK2J`, US$799/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKK2J (sample: https://oxaide.com/data/sg-institutional-kyb-graph)
- Oxaide Screen: Zero-Egress Global Sanctions & KYB Screening (`GZSWZ1NDJKKIR`, US$399/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKKIR (docs: https://hillmerehouse.com/data/oxaide-screen/)
- US SEC Form D Private Capital Offerings, 2021-2026 (`GZSWZ1NDJKLO8`, US$499/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLO8 (docs: https://hillmerehouse.com/data/oxaide-us-form-d/)
- US FDIC Bank Risk: Uninsured Deposits & CRE (`GZSWZ1NDJKLOC`, US$499/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOC (screener: https://hillmerehouse.com/data/us-bank-risk/)
- US Federal Corporate Exclusions: BIS, OFAC & HHS OIG (`GZSWZ1NDJKLOG`, US$399/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOG (sample: https://oxaide.com/data/us-federal-exclusions/private-offer)
- US Credit Covenants: SEC 8-K SOFR Grids & Leverage (`GZSWZ1NDJKLOK`, US$999/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOK (screener: https://hillmerehouse.com/data/us-credit-covenants/)
- US 10-K Supply Chain & Tariff Risk (`GZSWZ1NDJKLOO`, US$899/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOO (screener: https://hillmerehouse.com/data/us-supply-chain-tariff/)
- US M&A Merger Terms & Break Fees (`GZSWZ1NDJKLOS`, US$799/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOS (screener: https://hillmerehouse.com/data/us-ma-break-fees/ | sample: https://oxaide.com/data/us-ma-merger-terms/private-offer)
- US AI Data-Center Power Commitments & MW Leases (`GZSWZ1NDJKLOW`, US$1,199/mo): https://app.snowflake.com/marketplace/listing/GZSWZ1NDJKLOW (screener: https://hillmerehouse.com/data/us-datacenter-power/ | sample: https://oxaide.com/data/us-ai-datacenter-power/private-offer)
- APAC Public-Company Institutional Alpha Suite (JPX, HK SFC 14Y, India NSE 4Y, APAC Gov Orderbook, Taiwan Revenue): https://hillmerehouse.com/data/apac-alpha-signals/ | https://hillmerehouse.com/data/hk-short-alpha/

## License & Provenance

MIT License. Public register provenance: ACRA & GeBIZ via data.gov.sg (Singapore Open Data Licence v1.0), Singapore Government Gazette (`egazette.gov.sg`), BCA Contractors Registration System, MAS Financial Institutions Directory, GLEIF, and IRAS GST Register. Research, not legal or financial advice; confirm statutory filings directly on BizFile/IRAS.

## Hillmere Institutional Filings & Open Specimen Data

Every MCP preview tool is backed by full institutional datasets from **Hillmere Private Limited** (Singapore, UEN `201806463W`):

- **10 Verified 25-Row Sample CSVs & Snowflake SQL (GitHub):** https://github.com/leewenjie/hillmere-apac-us-filing-samples
- **Korea Open DART Event Data (Supply Contracts, CB/BW Refixing, Value-Up, 5% Stakes):** https://hillmerehouse.com/data/korea-dart-event-data/ | https://hillmerehouse.com/data/kr-dart-5pct-insider-clusters/
- **Japan FSA EDINET Buybacks & Cross-Shareholdings (PDL 1.0):** https://hillmerehouse.com/data/jp-edinet-buybacks/ | https://hillmerehouse.com/data/jp-cross-shareholdings/
- **Singapore ACRA Back-Book UEN Scrub (2.14M entities, free 50-UEN test):** https://hillmerehouse.com/data/sg-acra-backbook-scrub/
- **Snowflake Marketplace Hub (16 Live Shares, Provider `GZSWZ7YDQBJ`):** https://hillmerehouse.com/snowflake/
