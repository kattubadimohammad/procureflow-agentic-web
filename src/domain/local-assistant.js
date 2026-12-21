import {
  getSourcingBriefs,
  searchSuppliers,
  getSupplierEvidence,
  assessSupplierFit,
  getRfqs,
  analyzeRfq,
  getGovernanceSummary
} from "./procurement.js";

const briefPattern = /\bBRF-\d{3}\b/gi;
const supplierPattern = /\bSYN-\d{4}\b/gi;
const rfqPattern = /\bRFQ-\d{3}\b/gi;
const unique = values => [...new Set(values.map(value => value.toUpperCase()))];

function block(title, lines) {
  return { title, lines: lines.map(String) };
}

/**
 * Run a deliberately bounded, deterministic local assistant over the
 * synthetic catalogue. This function makes no network or model-provider calls.
 */
export function runLocalAssistantQuery(input) {
  const query = String(input || "").trim();
  if (!query) return { ok: false, blocks: [], notice: "Enter a question to use the local assistant." };

  const briefIds = unique(query.match(briefPattern) || []);
  const supplierIds = unique(query.match(supplierPattern) || []);
  const rfqIds = unique(query.match(rfqPattern) || []);
  const lower = query.toLowerCase();
  const blocks = [];
  const wantsBriefs = /\b(brief|briefs|sourcing)\b/.test(lower) || briefIds.length > 0;
  const wantsEvidence = /\b(evidence|documents?|certification|audit)\b/.test(lower);
  const wantsSupplier = /\b(supplier|suppliers|vendor|vendors|search|find)\b/.test(lower) || supplierIds.length > 0;
  const wantsFit = /\b(assess|assessment|fit|score|screen)\b/.test(lower);
  const wantsRfq = /\b(rfqs?|quotations?|quotes?)\b/.test(lower) || rfqIds.length > 0;
  const wantsGovernance = /\b(governance|audit queue|control records)\b/.test(lower);

  if (wantsBriefs) {
    const all = getSourcingBriefs();
    const selected = briefIds.length ? all.filter(item => briefIds.includes(item.id)) : all;
    const formatBrief = item =>
      `${item.id} — ${item.title} | ${item.category} | ${item.status} | Requirements: ${item.requirements.join(", ")} | Weights: capability ${item.evaluationWeights.capabilityMatch}%, evidence ${item.evaluationWeights.evidenceCoverage}%, commercial ${item.evaluationWeights.commercialFit}%`;
    if (!selected.length) {
      blocks.push(block("Sourcing briefs", ["No matching brief ID was found in the synthetic catalogue."]));
    } else if (briefIds.length && /\ball\b/.test(lower)) {
      blocks.push(block("All sourcing briefs", all.map(formatBrief)));
      blocks.push(block("Requested sourcing brief detail", selected.map(formatBrief)));
    } else {
      blocks.push(block(briefIds.length ? "Requested sourcing brief" : "All sourcing briefs", selected.map(formatBrief)));
    }
  }

  if (wantsSupplier || wantsEvidence || wantsFit) {
    let suppliers = [];
    if (supplierIds.length) {
      suppliers = supplierIds.flatMap(id => searchSuppliers(id, 1));
    } else {
      const match = query.match(/(?:search|find)\s+(?:for\s+)?(?:suppliers?\s+)?(?:with\s+)?(.+?)(?:\s+(?:and\s+)?(?:retrieve|show|inspect|view)\s+.*)?$/i);
      const term = match?.[1]?.replace(/[.?!]+$/, "").trim();
      if (term && term.length >= 2 && !/^(all|the|a supplier|suppliers)$/i.test(term)) suppliers = searchSuppliers(term, 20);
    }

    if (suppliers.length) {
      blocks.push(block("Supplier search results", suppliers.map(s =>
        `${s.name} (${s.id}) — ${s.country} · ${s.region} | Capabilities: ${s.capabilities.join(", ")} | MOQ: ${s.minimumOrderQuantity.toLocaleString()} | Lead time: ${s.leadTimeDays} days | Capacity: ${s.annualCapacityUnits.toLocaleString()} units/year`
      )));
    } else if (wantsSupplier && !wantsEvidence && !wantsFit) {
      blocks.push(block("Supplier search", ["No supplier match was found. Try a supplier ID such as SYN-0018 or a capability such as food-contact packaging."]));
    }

    if (wantsEvidence) {
      if (!suppliers.length) {
        blocks.push(block("Supplier evidence", ["Specify a supplier ID, for example SYN-0018, to retrieve its evidence catalogue."]));
      } else {
        for (const supplier of suppliers) {
          const result = getSupplierEvidence(supplier.id);
          blocks.push(block(`${result.supplierName} — evidence (${result.supplierId})`, [
            result.dataNotice,
            ...result.evidence.map(item => `${item.type}: ${item.status.toUpperCase()} · ${item.verificationStatus} — ${item.summary}`)
          ]));
        }
      }
    }

    if (wantsFit) {
      const briefId = briefIds[0];
      if (!briefId || !suppliers.length) {
        blocks.push(block("Supplier fit assessment", ["To calculate fit, include one sourcing brief ID and one supplier ID, for example: Assess BRF-001 against SYN-0018."]));
      } else {
        for (const supplier of suppliers) {
          const result = assessSupplierFit(briefId, supplier.id);
          if (result.ok === false) blocks.push(block("Supplier fit assessment", [result.reason]));
          else blocks.push(block(`Fit assessment — ${result.supplierName}`, [
            `Weighted fit: ${result.score}/100`,
            `Capability: ${result.components.capabilityMatch.score}/100 (${result.components.capabilityMatch.matchedRequirements.join(", ") || "no matched requirements"})`,
            `Evidence coverage: ${result.components.evidenceCoverage.score}/100; verification: NOT_VERIFIED`,
            `Commercial fit: ${result.components.commercialFit.score}/100`,
            `Evidence gaps: ${result.evidenceGaps.join(", ") || "None listed"}`,
            result.interpretation
          ]));
        }
      }
    }
  }

  if (wantsRfq) {
    const byRfq = rfqIds.length ? rfqIds.flatMap(id => getRfqs().filter(item => item.id === id)) : [];
    const byBrief = !rfqIds.length && briefIds.length ? briefIds.flatMap(id => getRfqs(id)) : [];
    const seenRfqIds = new Set();
    const rows = (rfqIds.length ? byRfq : briefIds.length ? byBrief : getRfqs()).filter(item => {
      if (seenRfqIds.has(item.id)) return false;
      seenRfqIds.add(item.id);
      return true;
    });
    const heading = !rfqIds.length && briefIds.length ? `RFQs for ${briefIds.join(", ")}` : "RFQ records";
    if (!rows.length) blocks.push(block("RFQ lookup", [briefIds.length && !rfqIds.length ? `No matching RFQ was found for ${briefIds.join(", ")}.` : "No matching RFQ was found."]));
    else if (!rfqIds.length && !briefIds.length && !/\b(list|all|show)\b/.test(lower)) blocks.push(block("RFQ lookup", ["Specify an RFQ ID such as RFQ-001, a sourcing brief ID such as BRF-001, or ask to list all RFQs."]));
    else blocks.push(block(heading, rows.map(item => `${item.id} — ${item.title} | Brief: ${item.briefId} | Status: ${item.status} | Quotations: ${item.quotationCount} | Currencies: ${item.currencies.join(", ")}`)));
    if (/\b(analy[sz]e|analysis|compare)\b/.test(lower) && rfqIds.length) {
      for (const id of rfqIds) {
        const result = analyzeRfq(id);
        if (result.ok === false) blocks.push(block("Quotation analysis", [result.reason]));
        else for (const group of result.currencyGroups) blocks.push(block(`${id} — ${group.currency} quotations`, [
          `Median unit price: ${group.medianUnitPrice}; quotations: ${group.quoteCount}`,
          ...group.quotes.map((quote, index) => `${index + 1}. ${quote.supplierName} (${quote.supplierId}) — ${quote.unitPrice} ${group.currency}; lead time ${quote.leadTimeDays} days; payment ${quote.paymentTermsDays} days; freight ${quote.freightIncluded ? "included" : "not included"}; validity ${quote.validityDays} days`),
          ...result.analysisNotes
        ]));
      }
    }
  }

  if (wantsGovernance) {
    const result = getGovernanceSummary();
    blocks.push(block("Governance summary", [
      `Total synthetic records: ${result.totalRecords}`,
      ...Object.entries(result.statusCounts).map(([key, value]) => `${key}: ${value}`),
      ...Object.entries(result.categoryCounts).map(([key, value]) => `${key}: ${value}`),
      `Outstanding issues: ${result.outstandingIssues}`,
      result.notice
    ]));
  }

  if (!blocks.length) {
    blocks.push(block("Local assistant capabilities", [
      "This provider-independent assistant works locally and does not call an AI model.",
      "Try: List all sourcing briefs and summarize BRF-001.",
      "Try: Search for SYN-0018 and retrieve its evidence.",
      "Try: Assess BRF-001 against SYN-0018.",
      "Try: Show RFQs for sourcing brief BRF-001.",
      "Try: Analyze RFQ-001 quotations.",
      "Try: Show the governance summary."
    ]));
  }

  return {
    ok: true,
    blocks,
    notice: "LOCAL MODE · Results are calculated from the on-page synthetic dataset. No AI provider, API key or network request is used. All records are illustrative; evidence is NOT_VERIFIED. This tool does not approve suppliers or recommend awards."
  };
}
