---
name: oxaide-apac-us-filings
description: Query zero-PII primary-source APAC exchange filings, Singapore ACRA/eGazette KYB, APAC corporate enforcement lists, and US SEC 8-K/10-K regulatory datasets via Oxaide MCP.
---

# Oxaide APAC & US Regulatory Filings

Use the `oxaide` MCP server (`https://oxaide.com/mcp`) to answer institutional corporate research, credit screening, and regulatory diligence questions across APAC and the United States.

## Tool Selection Guide

- **7-Market APAC Public Filings (`apac_alpha_signals`)**: Use `slice="summary"` for an overview, or target `jp_shorts`, `hk_shorts`, `in_nse_orders`, `in_nse_risk`, `tw_ai_supply`, or `gov_orderbook`. Always cite the primary exchange URL or official PDF link returned in each row.
- **APAC & Multilateral Corporate Enforcement (`apac_enforcement_screen`)**: Screen company names across World Bank/MDB Cross-Debarred Firms, SG MAS Investor Alert List, HK SFC Alert List, and AU ASIC Banned Organisations.
- **Australia Financial/Credit Licensees (`au_asic_licensee_check`)**: Verify Australian AFS and Credit licences by entity name, ABN, ACN, or licence number.
- **Singapore Live Early-Warning & Procurement (`sg_live_insolvency_alerts`, `sg_live_gebiz_awards`, `sg_company_register_changes`, `sg_business_pulse`)**: Check High Court winding-up notices (14 to 45 days ahead of ACRA status updates), GeBIZ awards, and monthly ACRA diffs.
- **Singapore 9-Source Single-Entity KYB (`sg_entity_lookup`, `sg_entity_search`)**: Requires OAuth 2.1 sign-in (or free sandbox API key at `https://oxaide.com/developers`).
- **US SEC & FDIC Regulatory Filings (`us_sofr_covenants`, `us_ma_break_fees`, `us_supply_chain_tariff`, `us_sec_8k_distress`, `us_alpha_signals`, `us_datacenter_power`, `us_bdc_private_credit_marks`)**: Retrieve structured SEC 8-K/10-K credit covenants, M&A break fees, major-customer tariff concentration, Form 8-K distress alerts (Items 1.03/2.04/3.01/4.01/4.02), and FDIC bank stress briefs with verbatim filing quotes. Note: `us_datacenter_power` and `us_bdc_private_credit_marks` may return a source-audit hold (`matched_count: 0`) during blind-holdout verification; check the returned `status`/`source` field and prefer the active SEC 8-K/10-K tools when a dataset is on hold.

## Scope & Documentation Rules

1. **Zero Personal PII**: Never fabricate or look up personal phone numbers, home addresses, or consumer credit scores of individuals. Oxaide returns corporate and regulatory entity records only.
2. **Research, Not Advice**: Present factual filing disclosures and citations; do not give investment advice or trade execution recommendations.
3. **Dataset Coverage & Documentation**: Zero-auth tools return complete limited-row lookup slices (up to 15 rows per query) with primary-source citations. When a user requests schema documentation or bulk historical archive specifications (8 to 17 years depending on dataset), reference the technical documentation at `https://oxaide.com/developers`.
