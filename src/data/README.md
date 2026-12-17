# Synthetic procurement dataset v1.0.0

Generate with `npm run data:generate` (Node.js 22+). The generator is deterministic with seed `20261217`.

## Record counts
- 10 sourcing briefs
- 100 synthetic supplier profiles
- 500 synthetic evidence records (five per supplier)
- 30 RFQs
- 150 quotations (five per RFQ)
- 100 illustrative evaluation records
- 200 illustrative governance records

## Data dictionary
IDs link records across sourcing briefs, suppliers, RFQs, quotations and evaluations. Supplier evidence includes type, status, issue/expiry dates, summary and verification status. Currency codes and prices are illustrative only and make no claim about market rates.

Evaluation scores are generated illustrative values, not computed from live evidence. Every evaluation requires human review. Governance records are mock events, not actual compliance findings.

## Safe-use notice
No Walmart data, actual supplier records, credentials, or confidential information is included. All records are marked SYNTHETIC; evidence is NOT_VERIFIED. Do not represent generated certifications, audits, sustainability statements or financial information as genuine or independently verified.
