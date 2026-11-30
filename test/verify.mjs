import assert from 'node:assert/strict';
import { callFlashMcp } from '../src/action.mjs';

const endpoint = 'https://api.flash.zone/mcp';

// 1. Verify benchmark_burn_decile
const burnRes = await callFlashMcp({
  endpoint,
  tool: 'benchmark_burn_decile',
  args: {
    stage: 'seed',
    sector: 'b2b_saas',
    corridor: 'US',
    burn_multiple: 1.8,
    gross_margin_pct: 78,
    nrr_pct: 112,
  },
});
const burnJson = JSON.parse(burnRes);
assert.ok(burnJson && typeof burnJson === 'object', 'Expected JSON object from benchmark_burn_decile');
console.log('PASS benchmark_burn_decile:', Object.keys(burnJson).slice(0, 8));

// 2. Verify simulate_runway_survival
const runwayRes = await callFlashMcp({
  endpoint,
  tool: 'simulate_runway_survival',
  args: {
    stage: 'seed',
    sector: 'ai_infra',
    corridor: 'US',
    cash_usd: 1800000,
    monthly_burn_usd: 95000,
    monthly_revenue_usd: 35000,
    monthly_growth_pct: 12,
  },
});
const runwayJson = JSON.parse(runwayRes);
assert.ok(runwayJson && typeof runwayJson === 'object', 'Expected JSON object from simulate_runway_survival');
console.log('PASS simulate_runway_survival:', Object.keys(runwayJson).slice(0, 8));

// 3. Verify score_company_readiness
const readyRes = await callFlashMcp({
  endpoint,
  tool: 'score_company_readiness',
  args: {
    stage: 'seed',
    sector: 'b2b_saas',
    corridor: 'US',
  },
});
const readyJson = JSON.parse(readyRes);
assert.ok(readyJson && typeof readyJson === 'object', 'Expected JSON object from score_company_readiness');
console.log('PASS score_company_readiness:', Object.keys(readyJson).slice(0, 8));
console.log('ALL 3 LIVE MCP TOOLS VERIFIED PASS');
