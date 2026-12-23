/**
 * Oxaide x402 Pay-Per-Call HTTP 402 Metering Module (Cloudflare Worker / Edge Compatible).
 *
 * Implements machine-to-machine HTTP 402 Payment Required challenges and fail-closed
 * payment-header verification for Oxaide MCP / REST B2B institutional data endpoints.
 * Zero external runtime dependencies; compatible with Coinbase / x402 Foundation
 * Base USDC facilitators and Cloudflare Workers.
 */

export interface X402PricingTier {
  tool: string;
  priceUsd: number;
  priceAtomicUsdc: string; // USDC has 6 decimals (1 USD = 1_000_000 atomic units)
  description: string;
  maxRowsPerCall: number;
}

export interface X402Config {
  payToAddress: string;
  network: 'eip155:8453' | 'eip155:84532'; // Base mainnet | Base Sepolia
  usdcAssetContract: string;
  facilitatorVerifyUrl?: string;
  maxTimeoutSeconds?: number;
}

export interface X402VerifyResult {
  paid: boolean;
  reason: string;
  payer?: string;
  txHash?: string;
}

export const BASE_MAINNET_USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
export const OXAIDE_BASE_USDC_TREASURY = '0xb19d3481835F0f952D04a70c5BcCf81135a40a5E';

export const OXAIDE_X402_PRICE_TABLE: Record<string, X402PricingTier> = {
  sg_entity_lookup: {
    tool: 'sg_entity_lookup',
    priceUsd: 0.02,
    priceAtomicUsdc: '20000',
    description: '9-source Singapore ACRA/IRAS/MAS/GLEIF/BCA/eGazette KYB entity lookup (full record)',
    maxRowsPerCall: 1,
  },
  sg_entity_search: {
    tool: 'sg_entity_search',
    priceUsd: 0.01,
    priceAtomicUsdc: '10000',
    description: 'Singapore ACRA 2.14M entity & alias search (up to 50 rows)',
    maxRowsPerCall: 50,
  },
  us_sofr_covenants: {
    tool: 'us_sofr_covenants',
    priceUsd: 0.10,
    priceAtomicUsdc: '100000',
    description: 'US SEC 8-K SOFR credit agreements & leverage covenants (up to 100 rows)',
    maxRowsPerCall: 100,
  },
  us_datacenter_power: {
    tool: 'us_datacenter_power',
    priceUsd: 0.15,
    priceAtomicUsdc: '150000',
    description: 'US SEC AI data-center binding vs pipeline MW commitments (up to 100 rows)',
    maxRowsPerCall: 100,
  },
  us_ma_break_fees: {
    tool: 'us_ma_break_fees',
    priceUsd: 0.10,
    priceAtomicUsdc: '100000',
    description: 'US SEC 8-K M&A merger terms & antitrust break-fee tiers (up to 100 rows)',
    maxRowsPerCall: 100,
  },
  us_supply_chain_tariff: {
    tool: 'us_supply_chain_tariff',
    priceUsd: 0.10,
    priceAtomicUsdc: '100000',
    description: 'US SEC 10-K >10% major customer & China/Taiwan tariff risk graph (up to 100 rows)',
    maxRowsPerCall: 100,
  },
  apac_alpha_signals: {
    tool: 'apac_alpha_signals',
    priceUsd: 0.25,
    priceAtomicUsdc: '250000',
    description: 'Pan-APAC 7-market institutional filing catalysts (JP/KR/IN/HK/TW/AU/SG)',
    maxRowsPerCall: 100,
  },
};

export function usdToAtomicUsdc(usd: number): string {
  if (!Number.isFinite(usd) || usd <= 0) {
    throw new Error(`Invalid USD price: ${usd}`);
  }
  return String(Math.round(usd * 1_000_000));
}

export function buildPaymentRequiredBody(
  resourceUrl: string,
  tier: X402PricingTier,
  cfg: X402Config,
) {
  return {
    x402Version: 2,
    error: 'payment_required',
    accepts: [
      {
        scheme: 'exact',
        network: cfg.network,
        maxAmountRequired: tier.priceAtomicUsdc,
        resource: resourceUrl,
        description: tier.description,
        mimeType: 'application/json',
        payTo: cfg.payToAddress,
        maxTimeoutSeconds: cfg.maxTimeoutSeconds ?? 60,
        asset: cfg.usdcAssetContract || BASE_MAINNET_USDC,
        extra: {
          name: 'USD Coin',
          version: '2',
          provider: 'Hillmere Private Limited (Oxaide)',
          annualLicenseUrl: 'https://hillmerehouse.com/snowflake/private-offer-order/',
        },
      },
    ],
  };
}

export function buildPaymentRequiredResponse(
  resourceUrl: string,
  tier: X402PricingTier,
  cfg: X402Config,
): Response {
  const payload = buildPaymentRequiredBody(resourceUrl, tier, cfg);
  const encoded = btoa(JSON.stringify(payload));
  return new Response(JSON.stringify(payload, null, 2), {
    status: 402,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'PAYMENT-REQUIRED': encoded,
      'X-Payment-Protocol': 'x402-v2',
      'X-Oxaide-Price-Usd': tier.priceUsd.toFixed(4),
      'Cache-Control': 'no-store',
    },
  });
}

export async function verifyX402PaymentHeader(
  paymentHeader: string | null,
  tier: X402PricingTier,
  cfg: X402Config,
  opts: {
    seenNonces?: Set<string>;
    fetchImpl?: typeof fetch;
  } = {},
): Promise<X402VerifyResult> {
  if (!paymentHeader || !paymentHeader.trim()) {
    return { paid: false, reason: 'missing_payment_header' };
  }

  let parsed: Record<string, unknown>;
  try {
    const raw = paymentHeader.trim();
    const jsonStr = raw.startsWith('{') ? raw : atob(raw);
    parsed = JSON.parse(jsonStr);
  } catch {
    return { paid: false, reason: 'malformed_payment_payload' };
  }

  const nonce = String(parsed.nonce || parsed.txHash || '');
  if (nonce && opts.seenNonces?.has(nonce)) {
    return { paid: false, reason: 'replayed_payment_nonce' };
  }

  const amount = String(parsed.amount || parsed.value || '0');
  if (BigInt(amount) < BigInt(tier.priceAtomicUsdc)) {
    return { paid: false, reason: 'insufficient_payment_amount' };
  }

  const payTo = String(parsed.payTo || parsed.to || '').toLowerCase();
  if (payTo !== cfg.payToAddress.toLowerCase()) {
    return { paid: false, reason: 'recipient_mismatch' };
  }

  if (cfg.facilitatorVerifyUrl) {
    const fn = opts.fetchImpl || fetch;
    const res = await fn(cfg.facilitatorVerifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentPayload: parsed,
        paymentRequirements: {
          scheme: 'exact',
          network: cfg.network,
          maxAmountRequired: tier.priceAtomicUsdc,
          payTo: cfg.payToAddress,
          asset: cfg.usdcAssetContract || BASE_MAINNET_USDC,
        },
      }),
    });
    if (!res.ok) {
      return { paid: false, reason: `facilitator_http_${res.status}` };
    }
    const verdict = (await res.json()) as { isValid?: boolean; payer?: string; txHash?: string; invalidReason?: string };
    if (!verdict.isValid) {
      return { paid: false, reason: verdict.invalidReason || 'facilitator_rejected' };
    }
    if (nonce && opts.seenNonces) {
      opts.seenNonces.add(nonce);
    }
    return { paid: true, reason: 'verified_by_facilitator', payer: verdict.payer, txHash: verdict.txHash };
  }

  return { paid: false, reason: 'facilitator_not_configured_fail_closed' };
}
