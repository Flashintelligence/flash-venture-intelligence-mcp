# FLASH Venture Intelligence MCP Server & GitHub Action

Deterministic startup survival modeling, stage-and-corridor burn-multiple decile benchmarking, and CAMP × RALT capital-readiness scoring via a live, read-only Streamable HTTP JSON-RPC 2.0 Model Context Protocol (MCP) server.

- **Live MCP Endpoint:** `https://api.flash.zone/mcp`
- **Service Manifest:** `https://api.flash.zone/manifest.json`
- **Cohort Benchmarks:** `https://flash.zone/cohorts`
- **Website:** `https://flash.zone`
- **Privacy Policy:** `https://flash.zone/privacy`
- **Support:** `contact@flash.zone`

## Available MCP Tools (Stateless, Read-Only, Zero Data Retention)

| Tool | Description |
| :--- | :--- |
| `simulate_runway_survival` | Deterministically computes 12/18/24-month survival probabilities, zero-cash date, burn multiple, 1,000-path fixed-seed Monte Carlo runway confidence band, and failure-mode decomposition across `US`, `JP`, `HK`, and `IN` corridors. |
| `benchmark_burn_decile` | Calibrates burn multiple, gross margin %, and net revenue retention (NRR %) against `stage × sector × corridor` peer distributions, returning continuous percentiles, D1–D10 deciles, and efficiency tier. |
| `score_company_readiness` | Computes structured CAMP × RALT pillar scores (Resilience, Acceleration, Leverage, Team) with explicit input provenance tagging and diligence readiness bands. |

All three tools are strictly read-only, idempotent, stateless compute functions that retain zero customer query payloads.

## Quick Connect (MCP Clients)

### Claude Desktop / Cursor / VS Code (`mcp.json`)

```json
{
  "mcpServers": {
    "flash-venture-intelligence": {
      "type": "streamable-http",
      "url": "https://api.flash.zone/mcp"
    }
  }
}
```

## GitHub Actions Usage

```yaml
- name: Run FLASH Burn Multiple Benchmark
  id: flash
  uses: Flashintelligence/flash-venture-intelligence-mcp@v1.0.0
  with:
    tool: benchmark_burn_decile
    arguments_json: |
      {
        "stage": "seed",
        "sector": "b2b_saas",
        "corridor": "US",
        "burn_multiple": 1.8,
        "gross_margin_pct": 78,
        "nrr_pct": 112
      }
```

## Local Verification

```bash
npm test
```

## Notice

Quantitative operational and capital-readiness diagnostics only. Not investment advice, securities solicitation, or valuation certification.

## License

MIT — Copyright (c) 2026 FLASH Intelligence.
