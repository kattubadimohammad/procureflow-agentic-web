# ProcureFlow Agentic Web

An open, browser-native agentic procurement platform demonstrating interoperable AI agents for sourcing, supplier intelligence, commercial analysis, and governance.

> Current status: Phase 1 browser prototype foundation committed. Cross-origin Supplier Evidence Registry and the full procurement workflow are not implemented yet.

## Phase 1 prototype

- Static procurement workspace with one synthetic sourcing brief and three synthetic supplier profiles.
- Supplier evidence records clearly marked as illustrative and not independently verified.
- Deterministic supplier-fit indicator with visible components and evidence gaps; it is not an approval or due-diligence decision.
- Read-only site actions for sourcing briefs, supplier search, evidence retrieval and fit screening.
- Two-agent network: Procurement Assistant and Supplier Intelligence specialist.
- Official Cognizant browser runtime, build scripts and network template copied from a pinned upstream commit.

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm run build:network
npm test
npm run serve
```

Open http://localhost:8080. Add a model connection in the runtime's AI model settings to use the chat. Never paste API keys into source files, GitHub issues, or this chat. Model-provider usage may incur charges depending on provider and key.

## Current scope and limitations

- All supplier and sourcing data is synthetic. Nothing represents a real supplier or Walmart sourcing event.
- The fit score is a deterministic screening indicator, not independently verified evidence, supplier approval, or an award recommendation.
- Phase 1 has no cross-origin peer network yet; peer policy remains closed.
- No RFQ is issued, no supplier is approved, and no email or external communication is sent.
- Static hosting is planned; production HTTPS and CORS configuration remain outstanding.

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
