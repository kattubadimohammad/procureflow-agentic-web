import test from "node:test";
import assert from "node:assert/strict";
import {DATASET,SUPPLIERS,getSourcingBriefs,searchSuppliers,getSupplierEvidence,assessSupplierFit,screenSuppliersForBrief,getRfqs,analyzeRfq,getGovernanceSummary,getGovernanceRecords,validateDataset} from "../src/domain/procurement.js";
test("dataset record volumes",()=>{assert.equal(SUPPLIERS.length,100);assert.equal(getSourcingBriefs().length,10);assert.equal(DATASET.supplierEvidence.length,500);assert.equal(DATASET.rfqs.length,30);assert.equal(DATASET.quotations.length,150);assert.equal(DATASET.evaluations.length,100);assert.equal(DATASET.governanceRecords.length,200);});
test("all IDs and foreign keys validate",()=>{const r=validateDataset();assert.equal(r.ok,true,JSON.stringify(r.checks));});
test("search covers IDs, country, capability and material without embedding evidence",()=>{for(const q of ["SYN-0001",SUPPLIERS[0].country,SUPPLIERS[0].capabilities[0],SUPPLIERS[0].materials[0]]){const r=searchSuppliers(q);assert.ok(r.length,q);assert.ok(r.every(s=>!("evidence" in s)));}assert.equal(searchSuppliers(" ").length,0);});
test("evidence has five NOT_VERIFIED synthetic records",()=>{const r=getSupplierEvidence("SYN-0001");assert.equal(r.evidence.length,5);assert.ok(r.evidence.every(e=>e.verificationStatus==="NOT_VERIFIED"));assert.match(r.dataNotice,/NOT_VERIFIED/);});
test("unknown supplier is refused",()=>assert.equal(getSupplierEvidence("BAD").ok,false));
test("fit is deterministic, weighted and not an approval",()=>{const a=assessSupplierFit("BRF-001","SYN-0001");assert.deepEqual(a,assessSupplierFit("BRF-001","SYN-0001"));assert.ok(a.score>=0&&a.score<=100);assert.equal(a.components.capabilityMatch.weight+a.components.evidenceCoverage.weight+a.components.commercialFit.weight,100);assert.match(a.interpretation,/not a verified supplier assessment/i);});
test("batch screening returns fit and evidence in one deterministic result",()=>{const r=screenSuppliersForBrief("BRF-001","food-contact packaging",5);assert.equal(r.ok,true);assert.equal(r.results.length,5);assert.ok(r.results.every(x=>x.fit.briefId==="BRF-001"&&x.fit.supplierId===x.supplierId&&x.evidenceStatus.verificationStatus==="NOT_VERIFIED"));assert.ok(r.results.every(x=>x.fit.score>=0&&x.fit.score<=100));assert.match(r.notice,/not supplier approval/i);assert.equal(screenSuppliersForBrief("BAD","food-contact packaging").ok,false);});
test("RFQ quotation analysis groups currencies without FX conversion",()=>{const rfq=getRfqs("BRF-001")[0],r=analyzeRfq(rfq.id);assert.equal(r.quoteCount,5);assert.ok(r.currencyGroups.length>=1);assert.match(r.analysisNotes.join(" "),/no foreign-exchange conversion/i);});
test("governance summary is scoped and synthetic",()=>{const r=getGovernanceSummary("SYN-0001");assert.equal(r.totalRecords,2);assert.match(r.notice,/Synthetic governance events only/);assert.equal(getGovernanceSummary("BAD").ok,false);});
test("unknown brief, supplier and RFQ IDs are refused",()=>{assert.equal(assessSupplierFit("BAD","SYN-0001").ok,false);assert.equal(assessSupplierFit("BRF-001","BAD").ok,false);assert.equal(analyzeRfq("BAD").ok,false);});

test("RFQ list enriches each RFQ with exact quotation count and currencies",()=>{const rows=getRfqs().slice(0,5);assert.equal(rows.length,5);for(const r of rows){const quotes=DATASET.quotations.filter(q=>q.rfqId===r.id);assert.equal(r.quotationCount,quotes.length);assert.deepEqual(r.currencies,[...new Set(quotes.map(q=>q.currency))].sort());}});
test("governance summary returns compact exact aggregates with reconciling category and status rows",()=>{const r=getGovernanceSummary();assert.equal(Object.values(r.categoryCounts).reduce((a,b)=>a+b,0),r.totalRecords);assert.equal(r.totalRecords,200);assert.equal(r.outstandingIssues,r.statusCounts.Open+r.statusCounts["Needs review"]);assert.deepEqual(r.categoryCounts,{"Certification expiry review":40,"Commercial variance review":38,"Evidence completeness":38,"Human approval checkpoint":45,"Supplier identity check":39});assert.deepEqual(r.statusCounts,{"Needs review":74,"Open":62,"Recorded":64});assert.deepEqual(r.categorySummary.reduce((a,x)=>(a[x.category]=x.count,a),{}),r.categoryCounts);assert.deepEqual(r.statusSummary.reduce((a,x)=>(a[x.status]=x.count,a),{}),r.statusCounts);assert.equal(r.summaryOnly,true);assert.equal("records" in r,false);});
test("supplier evidence direct lookup works without brief or capability parameters",()=>{const r=getSupplierEvidence("SYN-0001");assert.equal(r.supplierId,"SYN-0001");assert.equal(r.evidence.length,5);assert.ok(r.evidence.every(e=>e.verificationStatus==="NOT_VERIFIED"));});

import {screenAllSuppliersForBrief} from "../src/domain/procurement.js";
test("full-catalogue screening assesses all 100 suppliers deterministically and ranks top five",()=>{
 const a=screenAllSuppliersForBrief("BRF-001",5),b=screenAllSuppliersForBrief("BRF-001",5);
 assert.deepEqual(a,b);
 assert.equal(a.ok,true);
 assert.equal(a.totalSuppliersScreened,100);
 assert.equal(a.results.length,5);
 assert.ok(a.results.every(x=>x.weightedFitScore>=0&&x.weightedFitScore<=100));
 assert.deepEqual(a.results,[...a.results].sort((x,y)=>y.weightedFitScore-x.weightedFitScore||x.supplierId.localeCompare(y.supplierId)));
 assert.ok(a.results.every(x=>x.evidenceVerificationStatus==="NOT_VERIFIED"&&x.evidenceTotal===5));
 assert.ok(a.results.every(x=>x.weights.capabilityMatch+x.weights.evidenceCoverage+x.weights.commercialFit===100));
 assert.match(a.notice,/not supplier approval/i);
 assert.equal(screenAllSuppliersForBrief("UNKNOWN").ok,false);
});

test("governance review queue returns exact synthetic records with filters and pagination",()=>{
 const all=getGovernanceRecords({status:"Outstanding",limit:200});
 assert.equal(all.ok,true);assert.equal(all.totalMatching,136);assert.equal(all.records.length,50);
 assert.ok(all.records.every(r=>(r.status==="Open"||r.status==="Needs review")&&r.recordType==="SYNTHETIC"&&r.supplierName));
 const needs=getGovernanceRecords({status:"Needs review",limit:50});assert.equal(needs.totalMatching,74);assert.equal(needs.records.length,50);
 const open=getGovernanceRecords({status:"Open",limit:50});assert.equal(open.totalMatching,62);
 const page=getGovernanceRecords({status:"Outstanding",limit:20,offset:20});assert.equal(page.records.length,20);assert.equal(page.offset,20);assert.equal(new Set(page.records.map(r=>r.id)).size,20);
 const category=getGovernanceRecords({status:"Outstanding",control:"Certification expiry review",limit:50});assert.ok(category.records.every(r=>r.control==="Certification expiry review"&&r.status!=="Recorded"));
 assert.equal(getGovernanceRecords({status:"Unknown"}).ok,false);
});

test("RFQ analysis covers each quotation and preserves currency boundaries",()=>{
 const rows=getRfqs();assert.equal(rows.length,30);
 let total=0;
 for(const row of rows){const result=analyzeRfq(row.id);assert.equal(result.rfq.id,row.id);assert.equal(result.quoteCount,row.quotationCount);total+=result.quoteCount;
  for(const group of result.currencyGroups){assert.ok(group.quotes.every(q=>q.unitPrice>=0));assert.deepEqual(group.quotes,[...group.quotes].sort((a,b)=>a.unitPrice-b.unitPrice));assert.ok(group.quotes.every(q=>q.supplierName&&q.supplierId));}
 }
 assert.equal(total,150);assert.equal(analyzeRfq("UNKNOWN").ok,false);
});
test("RFQ analysis never mixes currencies and reports transparent commercial terms",()=>{
 const row=getRfqs()[0],result=analyzeRfq(row.id);
 assert.equal(result.quoteCount,DATASET.quotations.filter(q=>q.rfqId===row.id).length);
 for(const group of result.currencyGroups){assert.ok(group.quotes.every(q=>DATASET.quotations.find(x=>x.id===q.quotationId)?.currency===group.currency));for(const q of group.quotes){assert.ok(Number.isFinite(q.leadTimeDays));assert.ok(Number.isFinite(q.paymentTermsDays));assert.equal(typeof q.freightIncluded,"boolean");}}
 assert.match(result.analysisNotes.join(" "),/no foreign-exchange conversion/i);
});


test("supplier regions match their countries",()=>{
 const expected={India:"South Asia",Malaysia:"Southeast Asia",Thailand:"Southeast Asia",Indonesia:"Southeast Asia",Vietnam:"Southeast Asia","United States":"North America",Mexico:"North America",Germany:"Europe",Poland:"Europe","Türkiye":"Europe"};
 for(const supplier of SUPPLIERS){assert.equal(supplier.region,expected[supplier.country],supplier.id+" has an inconsistent country-region mapping");}
});

test("getRfqs filters accurately by briefId and preserves full list when omitted",()=>{
 const all=getRfqs();
 assert.equal(all.length,30);
 assert.equal(getRfqs("   ").length,30);
 const brf1=getRfqs("BRF-001");
 assert.deepEqual(brf1.map(r=>r.id),["RFQ-001","RFQ-011","RFQ-021"]);
 assert.ok(brf1.every(r=>r.briefId==="BRF-001"));
 assert.deepEqual(getRfqs(" brf-001 ").map(r=>r.id),["RFQ-001","RFQ-011","RFQ-021"]);
 assert.deepEqual(getRfqs("BRF-999"),[]);
});

import { readFileSync } from "node:fs";
test("dataset generator derives supplier region deterministically from country",()=>{
 const src=readFileSync(new URL("../src/data/generate_dataset.mjs",import.meta.url),"utf8");
 assert.match(src,/countryToRegion/);
 assert.match(src,/region:countryToRegion\[country\]/);
 assert.doesNotMatch(src,/region:pick\(regions\)/);
 for(const country of ["India","Vietnam","Thailand","Malaysia","Indonesia","Germany","Poland","Türkiye","Mexico","United States"]){
  assert.ok(src.includes(country),`Missing country mapping for ${country}`);
 }
});
