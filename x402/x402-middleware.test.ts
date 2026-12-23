import assert from 'node:assert/strict';
import {
  BASE_MAINNET_USDC,
  OXAIDE_X402_PRICE_TABLE,
  buildPaymentRequiredResponse,
  usdToAtomicUsdc,
  verifyX402PaymentHeader,
} from './x402-middleware.ts';

const CFG = {
  payToAddress: '0x1111111111111111111111111111111111111111',
  network: 'eip155:8453' as const,
  usdcAssetContract: BASE_MAINNET_USDC,
  facilitatorVerifyUrl: 'https://facilitator.example/verify',
};

async function run() {
  // 1. Atomic USDC conversion
  assert.equal(usdToAtomicUsdc(0.02), '20000');
  assert.equal(usdToAtomicUsdc(0.25), '250000');

  // 2. HTTP 402 response shape
  const tier = OXAIDE_X402_PRICE_TABLE.us_datacenter_power;
  const resp = buildPaymentRequiredResponse('https://oxaide.com/mcp/paid/us_datacenter_power', tier, CFG);
  assert.equal(resp.status, 402);
  assert.equal(resp.headers.get('X-Payment-Protocol'), 'x402-v2');
  const body = (await resp.json()) as { x402Version: number; accepts: Array<{ maxAmountRequired: string }> };
  assert.equal(body.x402Version, 2);
  assert.equal(body.accepts[0].maxAmountRequired, '150000');

  // 3. Fail-closed when missing or underpaid
  const miss = await verifyX402PaymentHeader(null, tier, CFG);
  assert.equal(miss.paid, false);
  assert.equal(miss.reason, 'missing_payment_header');

  const underpaid = btoa(JSON.stringify({ amount: '100', payTo: CFG.payToAddress, nonce: 'n-1' }));
  const underRes = await verifyX402PaymentHeader(underpaid, tier, CFG);
  assert.equal(underRes.paid, false);
  assert.equal(underRes.reason, 'insufficient_payment_amount');

  // 4. Verified payment + replay protection
  const seen = new Set<string>();
  const mockFetch = (async () =>
    new Response(JSON.stringify({ isValid: true, payer: '0xabc', txHash: '0xdeadbeef' }), { status: 200 })) as unknown as typeof fetch;

  const validHdr = btoa(JSON.stringify({ amount: '150000', payTo: CFG.payToAddress, nonce: 'n-ok-1' }));
  const okRes = await verifyX402PaymentHeader(validHdr, tier, CFG, { seenNonces: seen, fetchImpl: mockFetch });
  assert.equal(okRes.paid, true);
  assert.equal(okRes.txHash, '0xdeadbeef');

  const replayRes = await verifyX402PaymentHeader(validHdr, tier, CFG, { seenNonces: seen, fetchImpl: mockFetch });
  assert.equal(replayRes.paid, false);
  assert.equal(replayRes.reason, 'replayed_payment_nonce');

  console.log('x402-middleware tests PASSED (5/5 assertions)');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
