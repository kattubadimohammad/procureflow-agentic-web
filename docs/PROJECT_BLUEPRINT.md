# ProcureFlow Agentic Web — Project Blueprint

**Status:** Approved blueprint; Phase 1 implementation authorized and underway as of 17 December 2026.  
**Challenge:** Cognizant Open Agentic Web Challenge  
**Participation:** Individual / solo  
**Budget target:** ₹0, excluding any optional paid model-provider usage  
**Repository:** `kattubadimohammad/procureflow-agentic-web`

## 1. Product concept

ProcureFlow Agentic Web is a browser-native procurement workspace that coordinates specialist agents to support sourcing briefs, supplier intelligence, supplier evaluation, RFQ preparation, quotation analysis, and governance checks.

The project is intended to be a meaningful new implementation for the challenge, not a cosmetic rename of the Codegeist submission. It must demonstrate actual standards-based agent networking and cross-origin interoperability.

## 2. Functional modules

| Module | Intended capability |
|---|---|
| Sourcing Brief Workspace | Create, view, and structure sourcing requirements and evaluation criteria. |
| Supplier Intelligence | Search synthetic supplier profiles and retrieve supporting evidence. |
| Supplier Evaluation | Assess supplier fit against transparent, configurable criteria. |
| RFQ Intelligence | Convert approved sourcing requirements into an RFQ draft. |
| Quotation Analysis | Compare quotation line items, commercial terms, and deviations. |
| Governance & Audit | Check readiness, surface policy gaps, and show a traceable activity history. |

All demonstration records must be synthetic and clearly labelled as such.

## 3. Agent design

### Procurement Assistant — front agent
- Primary user-facing agent.
- Understands the requested procurement task and coordinates specialist agents.
- Explains results, assumptions, evidence, and next steps.

### Supplier Intelligence Specialist
- Searches the synthetic supplier catalogue and peer evidence registry.
- Retrieves evidence and assesses supplier fit against the sourcing brief.
- Distinguishes verified synthetic evidence from missing or unverified information.

### Commercial & Governance Specialist
- Analyses quotation data and commercial deviations.
- Calculates evaluation outputs using deterministic domain functions where appropriate.
- Checks governance readiness and explains gaps.

Delegation must be bounded, observable, and validated by the browser runtime.

## 4. Site actions

Proposed read-oriented capabilities:

- `get_sourcing_briefs`
- `get_brief_details`
- `search_suppliers`
- `assess_supplier_fit`
- `calculate_evaluation`
- `analyze_quotation`
- `check_governance_readiness`
- `get_audit_history`

Proposed draft-preparation capability:

- `prepare_rfq_draft`

The RFQ capability prepares a draft only. No agent-exposed action may approve a supplier, issue an RFQ, send an email, or execute another irreversible procurement operation.

Every action must have a clear input/output schema and an appropriate effect classification. The runtime must validate arguments and present consequential write actions for explicit user review and confirmation.

## 5. Open Agentic Web architecture

- Static HTML, CSS, and JavaScript website.
- Use the official Cognizant reference runtime and applicable Open Agentic Web specification.
- Author the agent network in Neuro SAN HOCON and publish the resolved JSON artifact.
- Publish a public `agent-manifest.json` and `links.json`.
- Keep public artifacts accessible over HTTPS with appropriate CORS headers.
- Use a browser-compatible OpenAI-style inference endpoint or other supported router.
- Support user-supplied keys only in the browser; never put keys in URLs, manifests, prompts, logs, analytics, action arguments, or peer requests.
- Use browser-local persistence for demo data and user preferences; no backend is required for the initial release.

The specification version and exact challenge-required snapshot must be frozen and recorded before implementation. Check the historical challenge snapshot first, then document any compatibility checks against later revisions.

## 6. Independent peer website

Create a separately hosted **Supplier Evidence Registry** on a distinct HTTPS origin. It will contain synthetic evidence records and expose a small, documented set of agent capabilities.

The interoperability demonstration should prove:

1. ProcureFlow can discover and load the exact named peer network through the peer's public manifest.
2. The user is asked for consent before contacting the peer.
3. The peer capability executes within the caller's browser/runtime and uses the caller's active model router.
4. The peer cannot access the caller's model key or change the caller's router.
5. Private user context is not shared unless a specific field is explicitly allowed.
6. Any reverse-direction access is limited to explicitly published, read-only ProcureFlow capabilities.

A same-origin mock or a local-only simulation is not sufficient evidence of cross-origin interoperability.

## 7. Privacy, safety, and execution controls

- Synthetic data only.
- Deny private context by default at site boundaries.
- Share only explicitly named and permitted fields.
- Ask for user consent before loading or invoking a third-party peer network.
- Apply bounded composition depth, agent invocations, remote calls, concurrency, and elapsed time.
- Validate manifests, network schemas, action arguments, peer origins, and response shapes.
- Fail closed on invalid networks, denied origins, cycles, or exceeded budgets.
- Do not automatically retry writes after an unknown outcome.
- Keep supplier approval, RFQ issuance, external communication, and other consequential decisions under human control.

## 8. Planned repository structure

The following is a planning outline, not a claim that these files or folders already exist:

```text
/
├── index.html
├── agent-manifest.json
├── links.json
├── site-actions.js
├── site.js
├── procureflow_procurement.hocon
├── procureflow_procurement.network.json
├── runtime/
├── peer-evidence/
├── bridge/
├── app/
├── src/
│   ├── domain/
│   └── data/
├── tests/
├── docs/
└── README.md
```

The official runtime and generated artifacts must retain their upstream notices and provenance. The final structure may change if required by the frozen specification or official reference tooling.

## 9. Domain logic and intellectual property

The original Codegeist repository `procureflow-intelligence` must remain untouched.

Domain concepts may inform this project, but any source code reuse requires a provenance and license review first. Do not copy code from a repository without clear reuse rights. Adaptation must be independently implemented where rights are unclear. Do not use Walmart confidential information, supplier data, credentials, internal systems, or employer-owned code without explicit authorization.

## 10. Validation strategy

- Domain-function unit tests and regression tests.
- Manifest and network schema validation.
- Agent delegation and action-schema tests.
- Cross-origin peer discovery and invocation tests using two independently hosted origins.
- Consent accepted and consent denied paths.
- API-key isolation and router-integrity tests.
- Private-context isolation tests.
- Invalid network, cycle, origin-denial, timeout, and execution-budget tests.
- CORS and HTTPS deployment checks.
- Browser end-to-end tests in a current Chromium-based browser.
- Manual review of all user-visible evidence, explanations, and human confirmation steps.

## 11. Delivery approach

The working plan is to progress through specification freeze, domain design, runtime/network integration, user interface, peer interoperability, testing, deployment, and submission assets. Dates are planning targets only and must be revalidated against the challenge deadline.

## 12. Submission evidence

Planned evidence includes:

- Public HTTPS ProcureFlow website.
- Public manifest, network JSON, and runtime artifacts.
- Working browser-based agent experience.
- Independently hosted peer website and a real cross-origin interaction.
- Demonstrations of consent, key isolation, and private-context boundaries.
- Public source repository and clear setup documentation.
- Screenshots.
- Public demo video under two minutes, recorded in the entrant's own voice and showing the running website in a browser.
- Final challenge submission completed before the official deadline.

## 13. Approval boundary

This document records the approved blueprint only. It does not authorize application implementation. Implementation must wait for the user's next explicit approval.
