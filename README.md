# ProcureFlow Agentic Web

An open, browser-native agentic procurement platform demonstrating interoperable AI agents for sourcing, supplier intelligence, commercial analysis, and governance.

> **Project status:** Documentation initialized. Application implementation has not started.

## Challenge

Built as a solo entry for the Cognizant Open Agentic Web Challenge. The project is intended to demonstrate a standards-aligned, browser-executed agent network that can interoperate with an independently hosted peer website.

## Goals

- Demonstrate a conforming Open Agentic Web site using the challenge's applicable specification snapshot.
- Provide useful procurement workflows over synthetic, non-confidential data.
- Show multi-agent delegation within the site and consent-based, cross-origin peer interoperability.
- Keep consequential procurement decisions under explicit human control.
- Target a ₹0 development budget using static hosting and open-source tooling; model-provider usage may still incur costs if a paid API key is used.

## Planned capabilities

1. Sourcing Brief Workspace
2. Supplier Intelligence
3. Supplier Evaluation
4. RFQ Intelligence
5. Quotation Analysis
6. Governance & Audit

## Planned agent network

- **Procurement Assistant:** user-facing front agent and workflow coordinator.
- **Supplier Intelligence Specialist:** supplier discovery, evidence retrieval, and fit assessment.
- **Commercial & Governance Specialist:** quotation analysis, evaluation support, and governance checks.

## Interoperability demonstration

A separately hosted **Supplier Evidence Registry** will expose synthetic supplier evidence through a second HTTPS origin. ProcureFlow will request access only after user consent. The demonstration will also test narrowly scoped, explicitly shared read-only capabilities in the opposite direction where supported by the specification.

## Architecture direction

- Static HTML, CSS, and browser JavaScript.
- Official Cognizant Agentic Web reference runtime and specification assets.
- Neuro SAN agent-network HOCON with a resolved JSON network artifact.
- Public `agent-manifest.json` and `links.json`.
- Synthetic data and browser-local persistence (IndexedDB/localStorage).
- No backend required for the initial demonstration.
- Browser-held model credentials only; never transmit a user's key to a peer site.

## Safety boundaries

Agents may prepare drafts and provide analysis. They will not autonomously approve suppliers, issue RFQs, send emails, or perform other irreversible procurement actions. Write actions must be explicitly reviewed and confirmed by the user. Private context is deny-by-default across site boundaries.

## Repository map (planned)

The directory structure will be added as implementation is approved. The current repository contains project documentation only.

## Documentation

- [Project blueprint](docs/PROJECT_BLUEPRINT.md)
- [Conformance and test checklist](docs/CONFORMANCE_CHECKLIST.md)

## Originality and data

This is a separate project from the author's ProcureFlow Intelligence Codegeist submission. The original repository is to remain untouched. Any reused domain logic must be reviewed for ownership and licensing before inclusion. Use synthetic data only; do not use Walmart confidential information, supplier records, internal systems, or employer-owned code without authorization.

## License

No license has been selected or added yet. Licensing will be decided after reviewing the provenance and reuse rights of all included code and dependencies.
