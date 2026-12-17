# ProcureFlow Agentic Web

An open, browser-native agentic procurement platform demonstrating interoperable AI agents for sourcing, supplier intelligence, commercial analysis, and governance.

> Current status: Phase 3 integration is committed and CI-validated. Real browser smoke testing, public hosting and cross-origin peer interoperability remain outstanding.

## Current prototype

- 10 synthetic sourcing briefs and 100 synthetic supplier profiles.
- 500 synthetic supplier evidence records, all marked NOT_VERIFIED.
- 30 synthetic RFQs and 150 synthetic quotations.
- 100 illustrative evaluation records and 200 illustrative governance records.
- Supplier search across ID, name, country, region, category, capability and material.
- Deterministic supplier screening using brief capability match, evidence coverage and relative commercial indicators (capacity, MOQ and lead time).
- RFQ quotation analysis grouped by currency; no FX conversion or automatic award recommendation.
- Read-only governance summaries.
- Procurement Assistant and Supplier Intelligence agent network with read-only website actions.
- Supplier list pagination in the browser UI.

## Data integrity and safe use

Run `npm run data:generate` to regenerate the deterministic dataset (Node.js 22+). See [dataset documentation](src/data/README.md).

All dataset records are synthetic. Evidence is NOT_VERIFIED. Generated evaluations and governance events are illustrative. Commercial comparisons are relative to this synthetic catalogue; prices are never compared across currencies. Scores are screening indicators only, not verified assessments, approvals, compliance decisions or award recommendations. Human review is required.

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm run check:network
npm run build:network
npm test
npm run serve
```

Open http://localhost:8080. Add a model connection in the runtime's AI model settings to use the chat. Never paste API keys into source files, GitHub issues, or this chat. Model-provider usage may incur charges depending on provider and key.

## Current scope and limitations

- All supplier, sourcing, evidence, RFQ, quotation, evaluation and governance data is synthetic.
- Cross-origin peer policy remains closed; a second-origin Supplier Evidence Registry is not implemented yet.
- Real browser runtime, BYOK provider and public-hosting smoke tests have not yet been completed.
- No supplier is approved, no RFQ is issued, and no email or external communication is sent.
- Production HTTPS and CORS configuration remain outstanding.

## Planned capabilities

1. Sourcing Brief Workspace
2. Supplier Intelligence
3. Supplier Evaluation
4. RFQ Intelligence
5. Quotation Analysis
6. Governance & Audit

## Architecture and provenance

- Official Cognizant agentify-website runtime and scripts; see UPSTREAM_NOTICES.md.
- Agent network source: procureflow_procurement.hocon. Generate its JSON using the official build script; do not edit generated JSON manually.
- Public agent-manifest.json and links.json.
- Browser-held BYOK model credentials; never transmit a user's key to a peer site.
- See the project blueprint, judging strategy, conformance checklist and implementation log in docs/.

## Originality and data

This is a separate project from the author's ProcureFlow Intelligence Codegeist submission. The original repository remains untouched. Any source-code reuse requires a provenance and license review. Do not use Walmart confidential information, supplier records, internal systems, or employer-owned code without authorization.

## License

No repository-wide license has been selected yet. The copied runtime retains its upstream license and notices.
