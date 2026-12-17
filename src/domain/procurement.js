export const SOURCING_BRIEFS = [
 {id:"BRF-001",title:"Flexible Barrier Packaging — Synthetic Sourcing Brief",category:"Flexible packaging",status:"Illustrative draft",requirements:["flexible barrier packaging","high-barrier laminates","recyclable mono-material structures"],evaluationWeights:{capabilityMatch:50,evidenceCoverage:30,sustainabilityEvidence:20},note:"Synthetic demonstration brief only. Not an active Walmart or customer sourcing event."}
];
export const SUPPLIERS = [
 {id:"SYN-001",name:"Northstar Barrier Labs",region:"Synthetic record — South Asia",capabilities:["flexible barrier packaging","mono-material films","high-barrier laminates"],materials:["PE","PP","barrier film"],evidence:[{id:"EV-001-A",type:"Capability statement",status:"provided",summary:"Illustrative capability overview for flexible barrier structures."},{id:"EV-001-B",type:"Quality process overview",status:"provided",summary:"Illustrative description of a documented quality process; not an audit."},{id:"EV-001-C",type:"Sustainability declaration",status:"missing",summary:"No sustainability declaration is included in this synthetic record."}]},
 {id:"SYN-002",name:"Evergreen Flexible Works",region:"Synthetic record — Southeast Asia",capabilities:["flexible barrier packaging","recyclable mono-material structures","printed rollstock"],materials:["PE","PP","mono-material"],evidence:[{id:"EV-002-A",type:"Capability statement",status:"provided",summary:"Illustrative capability overview for flexible packaging and printed rollstock."},{id:"EV-002-B",type:"Quality process overview",status:"missing",summary:"No quality process overview is included in this synthetic record."},{id:"EV-002-C",type:"Sustainability declaration",status:"provided",summary:"Illustrative sustainability statement; not independently verified."}]},
 {id:"SYN-003",name:"Apex Shield Materials",region:"Synthetic record — Europe",capabilities:["high-barrier laminates","food-contact packaging","technical film conversion"],materials:["PET","PE","laminate"],evidence:[{id:"EV-003-A",type:"Capability statement",status:"provided",summary:"Illustrative capability overview for high-barrier laminates."},{id:"EV-003-B",type:"Quality process overview",status:"provided",summary:"Illustrative quality-process summary; no audit evidence supplied."},{id:"EV-003-C",type:"Sustainability declaration",status:"provided",summary:"Illustrative sustainability declaration; not independently verified."}]}
];
export function getSourcingBriefs(){return structuredClone(SOURCING_BRIEFS);}
export function searchSuppliers(query){
 const q=String(query||"").trim().toLowerCase(); if(!q)return [];
 return SUPPLIERS.filter(s=>[s.name,s.id,s.region,...s.capabilities,...s.materials].join(" ").toLowerCase().includes(q)).map(({evidence,...s})=>structuredClone(s));
}
export function getSupplierEvidence(supplierId){
 const s=SUPPLIERS.find(x=>x.id===supplierId); if(!s)return {ok:false,reason:"Supplier ID was not found in the synthetic catalogue."};
 return {supplierId,supplierName:s.name,evidence:structuredClone(s.evidence),dataNotice:"Synthetic illustrative evidence only; not independently verified."};
}
export function assessSupplierFit(briefId,supplierId){
 const b=SOURCING_BRIEFS.find(x=>x.id===briefId),s=SUPPLIERS.find(x=>x.id===supplierId);
 if(!b)return {ok:false,reason:"Sourcing brief ID was not found."}; if(!s)return {ok:false,reason:"Supplier ID was not found in the synthetic catalogue."};
 const matched=b.requirements.filter(x=>s.capabilities.includes(x)),capabilityScore=Math.round(matched.length/b.requirements.length*100);
 const provided=s.evidence.filter(x=>x.status==="provided").length,evidenceScore=Math.round(provided/s.evidence.length*100);
 const sustainabilityProvided=s.evidence.some(x=>x.type==="Sustainability declaration"&&x.status==="provided"),sustainabilityScore=sustainabilityProvided?100:0,w=b.evaluationWeights;
 const score=Math.round((capabilityScore*w.capabilityMatch+evidenceScore*w.evidenceCoverage+sustainabilityScore*w.sustainabilityEvidence)/100);
 return {briefId,supplierId,supplierName:s.name,score,components:{capabilityMatch:{score:capabilityScore,weight:w.capabilityMatch,matchedRequirements:matched,allRequirements:b.requirements},evidenceCoverage:{score:evidenceScore,weight:w.evidenceCoverage,provided,total:s.evidence.length},sustainabilityEvidence:{score:sustainabilityScore,weight:w.sustainabilityEvidence,provided:sustainabilityProvided}},evidenceGaps:s.evidence.filter(x=>x.status!=="provided").map(x=>x.type),interpretation:"Deterministic synthetic screening indicator only. Not a verified supplier assessment, approval, compliance decision or recommendation to award business."};
}
