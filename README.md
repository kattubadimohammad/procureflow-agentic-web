# ProcureFlow Agentic Web

A browser-native procurement intelligence prototype built for the Open Agentic Web Challenge. It demonstrates how a website can expose read-only, structured procurement capabilities to a browser agent while keeping the underlying workflows inspectable and deterministic.

**Live demo:** https://kattubadimohammad.github.io/procureflow-agentic-web/  
**Agent manifest:** https://kattubadimohammad.github.io/procureflow-agentic-web/agent-manifest.json  
**Repository:** https://github.com/kattubadimohammad/procureflow-agentic-web

## What the prototype does

The site contains a deterministic synthetic procurement workspace and a browser-based agent interface.

- 10 synthetic sourcing briefs.
- 100 synthetic supplier profiles.
- 500 synthetic supplier evidence records.
- 30 synthetic RFQs and 150 synthetic quotations.
- 100 illustrative evaluation records and 200 illustrative governance records.
- Supplier search by supplier ID, name, country, region, category, capability and material.
- Weighted supplier screening using capability match (50%), evidence coverage (30%) and relative commercial indicators (20% for the BRF-001 example; weights are defined per brief).
- RFQ quotation analysis grouped by currency. Prices are not converted across currencies.
- Governance summaries and a filterable synthetic review queue.
- A provider-independent local procurement assistant for common supported queries.
- A configurable BYOK chat experience using the browser agent runtime.

## Agentic website implementation

The public `agent-manifest.json` describes the `procureflow_procurement` network and identifies `procurement_assistant` as its front agent. The network exposes eight read-only website actions:

1. `get_sourcing_briefs`
2. `search_suppliers`
3. `get_supplier_evidence`
4. `assess_supplier_fit`
5. `screen_suppliers_for_brief`
6. `get_rfqs`
7. `analyze_rfq_quotations`
8. `get_governance_summary`

The agent uses the browser runtime and the website action bridge. The optional model configuration is visitor-controlled (BYOK). The manifest currently uses the Otari router as its declared default; visitors may configure a supported provider in the UI.

The project does **not** currently publish a public MCP facade and does **not** enable cross-origin peer imports. The peer policy is deliberately closed. These are known scope limitations, not claimed capabilities.

## Data integrity and safe use

All supplier, sourcing, evidence, RFQ, quotation, evaluation and governance records are synthetic. Evidence is marked `NOT_VERIFIED`; a record labelled “provided” is not independently verified. Governance statuses are illustrative workflow labels, not compliance findings.

Scores are screening indicators only. Commercial comparisons are relative to the synthetic catalogue. Quotations are ranked only within the same currency. The prototype does not approve suppliers, issue RFQs, contact suppliers, send emails, validate real certifications, or make award recommendations. Human review is required.

Do not enter confidential, personal or employer-restricted information. No Walmart systems, internal supplier records or confidential employer data are used.

## Verification status

- **Automated project validation:** the repository's main-branch validation workflow passed after the latest integration.
- **Public deployment:** GitHub Pages deployment completed successfully; the live site and public manifest were checked.
- **Official Stage 1 conformance:** the official Cognizant checker workflow completed successfully on the recorded run. The checker used its reference driver for model interactions.
- **Real model request in the official checker:** skipped because the workflow did not have `CONFORMANCE_OTARI_API_KEY`; this run does not establish successful live Otari inference.
- **Manual browser workflow checks:** the synthetic supplier/evidence view, individual fit assessment, batch screening, RFQ comparison, governance summary and local assistant were exercised in the deployed browser.
- **BYOK chat test:** the configured Groq chat invoked `website_screen_suppliers_for_brief`, but the final model response was blocked by Groq HTTP 429 (tokens-per-minute limit). A successful end-to-end generative response is not yet verified.
- **Cross-origin peer interoperability:** not implemented or tested.

These statements describe the observed prototype status; they are not a guarantee of production readiness or hackathon results.

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm run check:network
npm run build:network
npm test
npm run serve
```

Open http://localhost:8080. To use the generative chat, configure a supported model connection in the runtime's AI model settings. Never commit API keys or paste them into public issues. Provider limits and charges depend on the selected provider and account.

For Google AI Studio free-tier keys, the preset defaults to `gemini-3.5-flash-lite` (avoiding high-demand flagship models such as `models/gemini-3.8-flash`). On transient HTTP `503` capacity spikes, the browser client applies a 20-second per-attempt timeout (failing fast on hangs) and bounded fallback to active Flash-Lite models (`gemini-3.5-flash-lite`, then `gemini-3.1-flash-lite`). `gemini-2.5-flash-lite` is intentionally excluded because access is restricted to projects with prior 2.5 usage history. HTTP `401` indicates an invalid key, `429` indicates a rate or quota limit, and `503` indicates a temporary server-side capacity spike — the offline Local procurement assistant remains available at zero cost.

Run `npm run data:generate` to regenerate the deterministic dataset. See [dataset documentation](src/data/README.md).

## Repository structure

- `index.html`, `styles.css`, `assistant.css`: public workspace and styling.
- `app.js`, `site.js`, `site-actions.js`: browser UI, runtime boot and read-only action registration.
- `src/domain/`: deterministic procurement logic and local assistant.
- `src/data/`: synthetic dataset and generation utilities.
- `procureflow_procurement.hocon`: source agent-network definition.
- `procureflow_procurement.network.json`: generated resolved network.
- `agent-manifest.json`, `links.json`: public agent-network discovery and linking metadata.
- `tests/`: automated tests.
- `docs/`: project plan, evidence and implementation notes.

## Originality and provenance

This is a separate project from the author's ProcureFlow Intelligence Codegeist submission. The Codegeist repository is not part of this project and must remain untouched. Runtime components retain their upstream notices; see [UPSTREAM_NOTICES.md](UPSTREAM_NOTICES.md). Review dependency and source provenance before redistribution.

## License

A repository-wide license has not yet been selected. Do not assume that the repository is licensed for reuse merely because it is publicly viewable. The copied runtime retains its upstream license and notices.
