# Judging Strategy — ProcureFlow Agentic Web

**Objective:** Maximise the quality and evidence of the submission across all four published judging criteria. This is a strategy document, not a prediction of scores or a guarantee of winning.

## 1. Specification baseline

The official Devpost rules require conformity with the Open Agentic Web specification published at the start of the submission period (11 November 2026). The official Cognizant repository FAQ states that MVP Profile 0.2 or 0.3 may be used and that they are the same apart from fixed links and typos.

**Project baseline:** MVP Profile 0.2 (6 November 2026), as the pre-submission-period snapshot. Before implementation, preserve the exact source snapshot/commit and run a documented compatibility review against Profile 0.3 (18 November 2026). Do not silently follow a later moving `main` branch.

Official references:
- Challenge rules: https://cognizant-agenticweb.devpost.com/rules
- Official specification: https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
- Official reference repository: https://github.com/cognizant-ai-labs/agentic-web

## 2. Judging criteria mapped to product evidence

### Technological Implementation

**What judges need to see:** A real open agentic website that uses the specification effectively, not a conventional chatbot with an agent label.

Planned evidence:
- Public, valid `agent-manifest.json`, resolved Neuro SAN network JSON, and `links.json`.
- Browser-executed two-agent minimum network with visible internal delegation.
- At least one grounded local site action or MCP capability.
- User-configurable supported model/router path, with clear key-handling behavior.
- Independent second-origin peer network discovered by exact name and loaded only after consent.
- Peer executes in the caller's browser and cannot receive the caller's BYOK key or replace the active router.
- Demonstrated private-context isolation, denied-origin behavior, invalid-network rejection, cycle handling, and execution budgets.
- Automated tests and a reproducible judge-facing test guide.

**Quality bar:** Every claim shown in the video must be reproducible from the public deployed site. Preserve test output and short evidence clips/screenshots for critical conformance behaviors.

### Design

**What judges need to see:** A coherent, polished product experience rather than a technical proof of concept.

Planned evidence:
- Clear sourcing workflow from brief to supplier evidence, evaluation, quotation comparison, and governance.
- A guided first-run experience with synthetic sample data and setup instructions.
- Clear distinction between evidence, calculations, assumptions, and model-generated suggestions.
- Visible provenance and understandable explanations for supplier fit and commercial results.
- Accessible, responsive interface with loading, empty, error, and confirmation states.
- A clear activity/agent trace that shows what happened without leaking secrets.

**Quality bar:** A judge unfamiliar with the project should understand the value and complete the core demo without developer assistance.

### Potential Impact

**What judges need to see:** A credible problem, a specific audience, and a solution that demonstrably addresses it. Shared tools or services may also be considered.

Planned evidence:
- Define a focused audience: sourcing and procurement teams handling supplier discovery, evidence review, RFQ preparation, and quotation evaluation.
- Demonstrate how evidence gathering and commercial review can become more structured, traceable, and interoperable.
- Publish reusable, documented synthetic procurement datasets/schemas or a small interoperability test harness if time and quality permit.
- Explain limitations honestly: synthetic data, no production supplier verification, no autonomous purchasing or approval.

**Quality bar:** Quantify only measured demo results. Do not invent time savings, ROI, supplier performance, or customer adoption.

### Quality of the Idea

**What judges need to see:** A creative, non-obvious use of open agentic websites and genuine understanding of the problem space.

Planned evidence:
- Treat procurement as an interconnected, multi-party evidence workflow rather than a standalone assistant.
- Use an independent Supplier Evidence Registry as a second agentic website, not a same-origin mock.
- Demonstrate how a sourcing workflow can request supplier evidence from a separately governed peer site with user consent.
- Keep policy, private context, credentials, and consequential actions under explicit control.
- Explain why open discovery and portable networks matter for supplier ecosystems.

**Quality bar:** Make the interoperability story central to the idea, with procurement as the concrete use case.

## 3. Critical path — must work before polish

1. Freeze and record the challenge specification snapshot.
2. Validate a minimal public manifest and resolved network.
3. Run the network in a real browser using the reference runtime.
4. Demonstrate internal delegation and one grounded capability.
5. Deploy a genuinely independent peer origin and demonstrate consent-based peer loading.
6. Verify BYOK isolation, router inheritance, and private-context boundaries.
7. Add procurement workflows around the proven protocol.
8. Automate negative-path and execution-budget tests.
9. Polish the experience and capture judge-ready evidence.
10. Rehearse and record the sub-two-minute video in the entrant's own voice.

Do not build all six business modules before proving the standards-critical path.

## 4. Demo narrative

The intended short demo should tell one connected story:

1. A sourcing manager opens a synthetic flexible-packaging brief.
2. ProcureFlow delegates supplier discovery and evaluates evidence.
3. The user chooses to contact the independent Supplier Evidence Registry and sees the destination and purpose before approving.
4. The peer network runs in the caller's browser; the UI makes clear that the peer does not receive the user's model key.
5. ProcureFlow combines the returned evidence with a transparent supplier comparison and quotation analysis.
6. The user reviews an RFQ draft; nothing is issued or sent automatically.
7. A concise execution trace shows the network and governance controls.

The final video must remain under two minutes, show the running site in a browser, and include the entrant explaining it in their own voice, as required by the rules.

## 5. Scope discipline

### Must-have
- Specification-conforming public artifacts and browser runtime.
- Two-agent internal network.
- Grounded capability.
- Real second-origin peer loading with consent.
- Credential and private-context isolation.
- Visible failure handling and execution limits.
- One complete procurement scenario that works reliably.
- Public deployment and submission-quality evidence.

### Should-have, only after must-haves pass
- Full six-module procurement workspace.
- Additional peer capabilities and reverse-direction read-only interoperability.
- Reusable synthetic dataset/schema or conformance harness.
- Richer audit visualization and accessibility refinements.

### Defer if they threaten reliability
- Complex analytics dashboards.
- Multiple model providers beyond a verified baseline.
- Authentication, backend persistence, or production integrations.
- Autonomous write operations, supplier approval, RFQ issuance, or email sending.
- Features that cannot be demonstrated and tested before the deadline.

## 6. Release gates

A release is not considered demo-ready until:
- [ ] All mandatory challenge artifacts are publicly accessible.
- [ ] The core workflow works in a clean browser session.
- [ ] Peer interaction uses two independently hosted origins.
- [ ] Consent, BYOK isolation, and private-context boundaries are demonstrated.
- [ ] Negative tests visibly fail safely.
- [ ] No unsupported product, impact, or compliance claims appear in the submission.
- [ ] The video and screenshots accurately reflect the deployed release.

## 7. Important constraints

- The published agent network is public by design; do not place secrets or confidential instructions in it.
- Use synthetic data only. Do not use Walmart confidential data, supplier records, internal systems, or employer-owned code without authorization.
- Review all source-code and dependency licenses before reuse.
- The original Codegeist repository remains untouched.
- A paid model API key may create usage costs; a ₹0 budget target is not a promise that all inference providers are free.
