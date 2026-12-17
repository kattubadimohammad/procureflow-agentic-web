# Implementation log

## Phase 1 — browser prototype foundation

**Started:** 17 December 2026

### Included in this phase
- Static procurement workspace using synthetic sourcing and supplier records.
- Deterministic supplier screening calculation with transparent components and evidence gaps.
- Read-only site actions for sourcing briefs, supplier search, evidence retrieval and fit screening.
- Procurement Assistant front agent and Supplier Intelligence specialist.
- Official Cognizant browser runtime, build scripts and network template copied from a pinned upstream commit.
- BYOK model settings provided by the official runtime; no model key is stored in source files.
- Node.js unit tests for deterministic domain behavior.

### Not included yet
- Independent Supplier Evidence Registry or cross-origin calls.
- Commercial & Governance specialist and remaining procurement modules.
- RFQ preparation, supplier approval, RFQ issuance, email sending or any write action.
- Production hosting, custom domain, public peer interoperability, or challenge submission.

### Validation status
Files are committed. Local Node.js build and test execution must be recorded separately; GitHub commits alone do not establish that the build, runtime, or tests pass.
