import dataset from "../data/procurement_dataset.json" with { type: "json" };
export const DATASET=dataset, SOURCING_BRIEFS=dataset.sourcingBriefs, SUPPLIERS=dataset.suppliers;
const clone=v=>structuredClone(v), byId=(a,id)=>a.find(x=>x.id===id);
const rangeScore=(v,min,max,higher=true)=>max===min?100:Math.round((higher?(v-min)/(max-min):1-(v-min)/(max-min))*100);
export function getDatasetSummary(){return {...clone(dataset.metadata.counts),version:dataset.metadata.version,disclaimer:dataset.metadata.disclaimer};}
export function getSourcingBriefs(){return clone(SOURCING_BRIEFS);}
export function searchSuppliers(query,limit=100){const q=String(query||"").trim().toLowerCase();if(!q)return [];return clone(SUPPLIERS.filter(s=>[s.id,s.name,s.country,s.region,...s.categories,...s.capabilities,...s.materials].join(" ").toLowerCase().includes(q)).slice(0,Math.max(1,Math.min(Number(limit)||100,100))));}
export function getSupplierEvidence(id){const s=byId(SUPPLIERS,id);if(!s)return {ok:false,reason:"Supplier ID was not found in the synthetic catalogue."};return {supplierId:id,supplierName:s.name,evidence:clone(dataset.supplierEvidence.filter(e=>e.supplierId===id)),dataNotice:"Synthetic illustrative evidence only. NOT_VERIFIED; a provided record is not proof of certification, audit or compliance."};}
export function assessSupplierFit(briefId,supplierId){
 const b=byId(SOURCING_BRIEFS,briefId),s=byId(SUPPLIERS,supplierId);if(!b)return {ok:false,reason:"Sourcing brief ID was not found."};if(!s)return {ok:false,reason:"Supplier ID was not found in the synthetic catalogue."};
 const matched=b.requirements.filter(r=>s.capabilities.includes(r)),cap=Math.round(matched.length/Math.max(b.requirements.length,1)*100),ev=dataset.supplierEvidence.filter(e=>e.supplierId===supplierId),provided=ev.filter(e=>e.status==="provided").length,evidence=Math.round(provided/Math.max(ev.length,1)*100);
 const capacities=SUPPLIERS.map(x=>x.annualCapacityUnits),moqs=SUPPLIERS.map(x=>x.minimumOrderQuantity),leads=SUPPLIERS.map(x=>x.leadTimeDays);
 const capacity=rangeScore(s.annualCapacityUnits,Math.min(...capacities),Math.max(...capacities)),moq=rangeScore(s.minimumOrderQuantity,Math.min(...moqs),Math.max(...moqs),false),lead=rangeScore(s.leadTimeDays,Math.min(...leads),Math.max(...leads),false),commercial=Math.round((capacity+moq+lead)/3),w=b.evaluationWeights;
 return {briefId,supplierId,supplierName:s.name,score:Math.round((cap*w.capabilityMatch+evidence*w.evidenceCoverage+commercial*w.commercialFit)/100),components:{capabilityMatch:{score:cap,weight:w.capabilityMatch,matchedRequirements:matched,allRequirements:clone(b.requirements)},evidenceCoverage:{score:evidence,weight:w.evidenceCoverage,provided,total:ev.length,verificationStatus:"NOT_VERIFIED"},commercialFit:{score:commercial,weight:w.commercialFit,capacityScore:capacity,moqScore:moq,leadTimeScore:lead,method:"Relative min-max screening within this synthetic catalogue; higher capacity and lower MOQ/lead time score better."}},evidenceGaps:ev.filter(e=>e.status!=="provided").map(e=>e.type),interpretation:"Deterministic synthetic screening indicator only. Commercial values are illustrative and relative to this dataset. Not a verified supplier assessment, approval, compliance decision or recommendation to award business."};
}
export function screenSuppliersForBrief(briefId,query,limit=5){
 const b=byId(SOURCING_BRIEFS,briefId);if(!b)return {ok:false,reason:"Sourcing brief ID was not found."};
 const q=String(query||"").trim();if(q.length<2)return {ok:false,reason:"Provide a supplier capability, material or search term of at least two characters."};
 const cap=Math.max(1,Math.min(Number(limit)||5,10));
 const matches=searchSuppliers(q,cap);
 const assessments=matches.map(s=>{const fit=assessSupplierFit(briefId,s.id);const evidence=dataset.supplierEvidence.filter(e=>e.supplierId===s.id);return {supplierId:s.id,supplierName:s.name,country:s.country,capabilities:clone(s.capabilities),evidenceStatus:{provided:evidence.filter(e=>e.status==="provided").length,total:evidence.length,verificationStatus:"NOT_VERIFIED",missingEvidence:evidence.filter(e=>e.status!=="provided").map(e=>e.type)},fit};});
 return {ok:true,brief:{id:b.id,title:b.title,requirements:clone(b.requirements),weights:clone(b.evaluationWeights)},query:q,matchCount:matches.length,results:assessments,methodology:"One deterministic batch operation. Capability match is matched requirements / total requirements. Evidence coverage is provided records / all evidence records; all evidence remains NOT_VERIFIED. Commercial fit averages relative min-max scores for capacity (higher is better), MOQ (lower is better), and lead time (lower is better). Weighted score applies the brief's configured weights.",notice:"All records and scores are synthetic and illustrative. This is screening only, not supplier approval, due diligence, certification validation or an award recommendation."};
}
export function getRfqs(briefId){const normalized=briefId===undefined||briefId===null?"":String(briefId).trim().toUpperCase();const rows=normalized?dataset.rfqs.filter(r=>r.briefId.toUpperCase()===normalized):dataset.rfqs;return clone(rows.map(r=>{const quotes=dataset.quotations.filter(q=>q.rfqId===r.id);return {...r,quotationCount:quotes.length,currencies:[...new Set(quotes.map(q=>q.currency))].sort()};}));}
export function analyzeRfq(id){const rfq=byId(dataset.rfqs,id);if(!rfq)return {ok:false,reason:"RFQ ID was not found."};const quotes=dataset.quotations.filter(q=>q.rfqId===id),currencies=[...new Set(quotes.map(q=>q.currency))];const currencyGroups=currencies.map(currency=>{const group=quotes.filter(q=>q.currency===currency).sort((a,b)=>a.unitPrice-b.unitPrice),n=group.length,median=n%2?group[(n-1)/2].unitPrice:(group[n/2-1].unitPrice+group[n/2].unitPrice)/2;return {currency,quoteCount:n,medianUnitPrice:Number(median.toFixed(2)),quotes:group.map(q=>({quotationId:q.id,supplierId:q.supplierId,supplierName:byId(SUPPLIERS,q.supplierId)?.name,unitPrice:q.unitPrice,paymentTermsDays:q.paymentTermsDays,leadTimeDays:q.leadTimeDays,freightIncluded:q.freightIncluded,validityDays:q.validityDays}))};});return {rfq:clone(rfq),quoteCount:quotes.length,currencyGroups,analysisNotes:["Prices are compared only within the same currency; no foreign-exchange conversion is performed.","Lowest price is not automatically the best offer. Review scope, freight, payment terms, lead time and validity.","All quotations and commercial terms are synthetic and require human review."]};}
export function getGovernanceSummary(id){if(id&&!byId(SUPPLIERS,id))return {ok:false,reason:"Supplier ID was not found."};const records=dataset.governanceRecords.filter(g=>!id||g.supplierId===id);const tally=field=>Object.fromEntries([...new Set(records.map(r=>r[field]))].sort().map(value=>[value,records.filter(r=>r[field]===value).length]));const statusCounts=tally("status"),categoryCounts=tally("control");const statusSummary=Object.entries(statusCounts).map(([status,count])=>({status,count}));const categorySummary=Object.entries(categoryCounts).map(([category,count])=>({category,count}));const outstandingIssues=(statusCounts["Open"]||0)+(statusCounts["Needs review"]||0);return {supplierId:id||null,totalRecords:records.length,statusCounts,categoryCounts,statusSummary,categorySummary,outstandingIssues,summaryOnly:true,notice:"Synthetic governance events only. These exact aggregate counts are calculated directly from the dataset. They are not actual findings, approvals or completed controls."};}
/**
 * Return a paginated, deterministic view of synthetic governance events.
 * By default, only Open and Needs review records are included for the human-review queue.
 */
export function getGovernanceRecords({status="Outstanding",control="",limit=20,offset=0}={}){
 const allowedStatuses=["Open","Needs review","Recorded"];
 if(status!=="Outstanding"&&!allowedStatuses.includes(status))return {ok:false,reason:"Governance status filter is not supported."};
 const cap=Math.max(1,Math.min(Number(limit)||20,50)),start=Math.max(0,Number(offset)||0),needle=String(control||"").trim();
 const matches=dataset.governanceRecords.filter(g=>(status==="Outstanding"?g.status!=="Recorded":g.status===status)&&(!needle||g.control===needle));
 const rows=matches.slice(start,start+cap).map(g=>({...clone(g),supplierName:byId(SUPPLIERS,g.supplierId)?.name||"Unknown synthetic supplier"}));
 return {ok:true,totalMatching:matches.length,offset:start,limit:cap,records:rows,notice:"Synthetic governance events only. Open and Needs review are workflow labels in this illustrative dataset, not verified compliance findings. Human review is required before any real-world conclusion or action."};
}
export function validateDataset(){const unique=a=>new Set(a.map(x=>x.id)).size===a.length,si=new Set(SUPPLIERS.map(x=>x.id)),bi=new Set(SOURCING_BRIEFS.map(x=>x.id)),ri=new Set(dataset.rfqs.map(x=>x.id));const checks={uniqueIds:[SOURCING_BRIEFS,SUPPLIERS,dataset.supplierEvidence,dataset.rfqs,dataset.quotations,dataset.evaluations,dataset.governanceRecords].every(unique),allRecordsSynthetic:Object.entries(dataset).filter(([,v])=>Array.isArray(v)).every(([,a])=>a.every(x=>x.recordType==="SYNTHETIC")),evidenceSupplierReferences:dataset.supplierEvidence.every(x=>si.has(x.supplierId)),rfqBriefReferences:dataset.rfqs.every(x=>bi.has(x.briefId)),quotationReferences:dataset.quotations.every(x=>ri.has(x.rfqId)&&si.has(x.supplierId)),evaluationReferences:dataset.evaluations.every(x=>bi.has(x.briefId)&&si.has(x.supplierId)),governanceSupplierReferences:dataset.governanceRecords.every(x=>si.has(x.supplierId))};return {ok:Object.values(checks).every(Boolean),checks,counts:getDatasetSummary()};}
/**
 * Screen the complete synthetic supplier catalogue without an LLM or network call.
 * Returns the complete screened count and a deterministic top-N ranking.
 */
export function screenAllSuppliersForBrief(briefId, limit=5){
 const b=byId(SOURCING_BRIEFS,briefId);
 if(!b)return {ok:false,reason:"Sourcing brief ID was not found."};
 const topN=Math.max(1,Math.min(Number(limit)||5,20));
 const results=SUPPLIERS.map(s=>{
  const fit=assessSupplierFit(briefId,s.id);
  const evidence=dataset.supplierEvidence.filter(e=>e.supplierId===s.id);
  return {
   supplierId:s.id,supplierName:s.name,country:s.country,region:s.region,
   capabilities:clone(s.capabilities),
   capabilityMatch:fit.components.capabilityMatch.score,
   matchedRequirements:clone(fit.components.capabilityMatch.matchedRequirements),
   missingCapabilities:fit.components.capabilityMatch.allRequirements.filter(r=>!fit.components.capabilityMatch.matchedRequirements.includes(r)),
   evidenceCoverage:fit.components.evidenceCoverage.score,
   evidenceProvided:fit.components.evidenceCoverage.provided,
   evidenceTotal:fit.components.evidenceCoverage.total,
   evidenceVerificationStatus:"NOT_VERIFIED",
   evidenceGaps:clone(fit.evidenceGaps),
   commercialFit:fit.components.commercialFit.score,
   weightedFitScore:fit.score,
   weights:clone(b.evaluationWeights)
  };
 }).sort((a,b)=>b.weightedFitScore-a.weightedFitScore||a.supplierId.localeCompare(b.supplierId));
 return {
  ok:true,brief:{id:b.id,title:b.title,requirements:clone(b.requirements),weights:clone(b.evaluationWeights)},
  totalSuppliersScreened:results.length,rankingMethod:"Weighted fit score descending; supplier ID ascending breaks ties.",
  results:results.slice(0,topN),methodology:"Every supplier in the synthetic catalogue is assessed using the same deterministic function. Capability match = matched requirements / total requirements. Evidence coverage = provided evidence records / all evidence records; all evidence remains NOT_VERIFIED. Commercial fit averages relative min-max scores for capacity (higher is better), MOQ (lower is better) and lead time (lower is better). Weighted fit applies the sourcing brief's configured component weights.",
  notice:"All suppliers, evidence and scores are synthetic and illustrative. Screening is not supplier approval, due diligence, certification validation or an award recommendation."
 };
}
