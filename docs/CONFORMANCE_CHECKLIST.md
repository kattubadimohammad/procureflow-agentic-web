# Open Agentic Web — Conformance & Validation Checklist

**Status:** Planning checklist. No implementation or test result is implied by this document.

Freeze the exact challenge-applicable specification snapshot before treating any item below as a final compliance requirement. Use the official Cognizant Agentic Web specification and reference runtime as the source of truth.

## A. Public site artifacts

- [ ] Production site is publicly reachable over HTTPS.
- [ ] Public `agent-manifest.json` is served at the expected location.
- [ ] Manifest references the intended named agent network.
- [ ] Resolved network JSON is public, valid, and contains no unresolved includes or environment substitutions.
- [ ] Public `links.json` resolves named peer references to exact URLs.
- [ ] Required browser runtime is present and loaded correctly.
- [ ] Public artifacts have suitable CORS headers.
- [ ] All referenced assets and URLs work from a clean browser session.

## B. Agent network and browser runtime

- [ ] Network conforms to the frozen specification snapshot.
- [ ] Network schema and manifest validation pass.
- [ ] At least two agents are present and delegation works.
- [ ] Runtime supports the required model-router configuration.
- [ ] User can configure a supported model endpoint/key where applicable.
- [ ] Model credentials remain in the caller's browser.
- [ ] Streaming, tool calls, errors, and bounded history behave correctly.
- [ ] At least one grounded capability works through a supported MCP tool or registered local site action.
- [ ] Agent output distinguishes source-backed evidence, calculations, and assumptions.

## C. Procurement workflows

- [ ] Sourcing brief can be viewed and structured.
- [ ] Supplier search returns synthetic records.
- [ ] Supplier fit assessment explains criteria and evidence.
- [ ] Supplier evaluation is reproducible and transparent.
- [ ] RFQ draft can be prepared without sending or issuing it.
- [ ] Quotation analysis explains calculations and deviations.
- [ ] Governance checks identify missing controls and evidence.
- [ ] Audit history is understandable and traceable.

## D. Cross-origin interoperability

- [ ] Supplier Evidence Registry is deployed on a separate HTTPS origin.
- [ ] Peer manifest and named network are publicly accessible.
- [ ] ProcureFlow resolves the exact peer network name and URL.
- [ ] User consent is requested before peer contact.
- [ ] Consent denial prevents the peer request.
- [ ] Consent acceptance permits the intended bounded peer interaction.
- [ ] Peer execution uses the caller's active router as required by the specification.
- [ ] Peer cannot access the caller's API key or alter the caller's router.
- [ ] Private context is absent unless explicitly allowlisted.
- [ ] Any reverse-direction capability is explicitly published and read-only.
- [ ] CORS, timeout, malformed response, and denied-origin paths are tested.

## E. Safety and bounded execution

- [ ] Site actions have validated schemas and effect classifications.
- [ ] Consequential write actions show destination and arguments for user review.
- [ ] No autonomous supplier approval, RFQ issuance, or external email sending exists.
- [ ] No duplicate write retry occurs after an unknown outcome.
- [ ] Cycles and excessive composition depth are rejected.
- [ ] Agent invocation, remote-call, concurrency, and elapsed-time budgets are enforced.
- [ ] Invalid network or action input fails closed.
- [ ] No secrets appear in URLs, manifests, prompts, logs, analytics, or peer requests.
- [ ] User can clear locally stored demo data and credentials/profile settings.

## F. Data, licensing, and originality

- [ ] All demonstration supplier and quotation data is synthetic.
- [ ] No Walmart confidential information or unauthorized employer material is used.
- [ ] Reused source code has documented ownership and compatible licensing.
- [ ] Official runtime and third-party notices are preserved.
- [ ] Project is materially distinct from the earlier Codegeist submission.
- [ ] License choice is made only after provenance review.

## G. Quality assurance

- [ ] Unit and regression tests pass.
- [ ] Manifest and network validators pass.
- [ ] Browser end-to-end tests pass.
- [ ] Cross-origin tests run against two independent deployed origins.
- [ ] Consent, key isolation, and private-context isolation are demonstrated.
- [ ] Clean-session manual test is completed.
- [ ] No console errors or broken public assets remain.
- [ ] Accessibility, responsive layout, and clear error states are reviewed.

## H. Challenge submission

- [ ] Public website URL is entered in the submission.
- [ ] Public GitHub repository URL is entered.
- [ ] Public demo video is under two minutes.
- [ ] Entrant explains the project in their own voice.
- [ ] Video shows the running website in a browser.
- [ ] Video uses no unauthorized third-party trademarks or copyrighted music.
- [ ] Required screenshots are uploaded.
- [ ] Description explains the idea, implementation, impact, and interoperability.
- [ ] Submission is tested from a judge-like clean browser session.
- [ ] Final submission is completed before the official deadline.

## Official reference

- Cognizant Agentic Web project: https://github.com/cognizant-ai-labs/agentic-web

This checklist is a project QA aid, not a certification or guarantee of challenge eligibility or judging outcome.
