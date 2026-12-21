import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {runLocalAssistantQuery} from "../src/domain/local-assistant.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("local assistant returns all briefs and a requested brief detail",()=>{
 const result=runLocalAssistantQuery("List all sourcing briefs and summarize BRF-001.");
 assert.equal(result.ok,true);
 assert.equal(result.blocks[0].title,"All sourcing briefs");
 assert.equal(result.blocks[0].lines.length,10);
 assert.equal(result.blocks[1].title,"Requested sourcing brief detail");
 assert.match(result.blocks[1].lines[0],/BRF-001.*Flexible packaging/);
 assert.match(result.notice,/No AI provider/);
});

test("local assistant searches a supplier and retrieves all five evidence records",()=>{
 const result=runLocalAssistantQuery("Search for SYN-0018 and retrieve its evidence.");
 assert.equal(result.ok,true);
 assert.match(result.blocks[0].lines[0],/Pioneer Manufacturing 018.*SYN-0018/);
 const evidence=result.blocks.find(item=>item.title.includes("evidence"));
 assert.ok(evidence);
 assert.equal(evidence.lines.filter(line=>line.includes("NOT_VERIFIED")).length,6);
 assert.match(result.notice,/synthetic dataset/);
});

test("local assistant calculates fit without provider access",()=>{
 const result=runLocalAssistantQuery("Assess BRF-001 against SYN-0018.");
 assert.ok(result.blocks.some(item=>item.lines.some(line=>line.includes("Weighted fit:"))));
});

test("local assistant analyzes RFQ quotations by currency",()=>{
 const result=runLocalAssistantQuery("Analyze RFQ-001 quotations.");
 assert.ok(result.blocks.some(item=>item.title.includes("INR quotations")));
 assert.ok(result.blocks.some(item=>item.title.includes("EUR quotations")));
});

test("local assistant returns governance aggregates",()=>{
 const result=runLocalAssistantQuery("Show the governance summary.");
 assert.ok(result.blocks.some(item=>item.lines.some(line=>line.includes("Total synthetic records: 200"))));
});

test("local assistant gives safe guidance for unsupported prompts",()=>{
 assert.match(runLocalAssistantQuery("Hello").blocks[0].title,/capabilities/);
 assert.equal(runLocalAssistantQuery("").ok,false);
});

test("local assistant matches plural RFQs and filters by briefId",()=>{
 const brf1=runLocalAssistantQuery("Show RFQs for sourcing brief BRF-001.");
 assert.equal(brf1.ok,true);
 const rfqBlock=brf1.blocks.find(item=>item.title==="RFQs for BRF-001");
 assert.ok(rfqBlock,"Expected brief-filtered RFQ block");
 assert.equal(rfqBlock.lines.length,3);
 assert.ok(rfqBlock.lines.every(line=>line.includes("Brief: BRF-001")));
 assert.match(rfqBlock.lines[0],/RFQ-001/);

 const noShow=runLocalAssistantQuery("RFQs for BRF-002");
 const rfqBlock2=noShow.blocks.find(item=>item.title==="RFQs for BRF-002");
 assert.ok(rfqBlock2);
 assert.equal(rfqBlock2.lines.length,3);
 assert.ok(rfqBlock2.lines.every(line=>line.includes("Brief: BRF-002")));

 const allRfqs=runLocalAssistantQuery("List all RFQs");
 const allBlock=allRfqs.blocks.find(item=>item.title==="RFQ records");
 assert.ok(allBlock);
 assert.equal(allBlock.lines.length,30);

 const missing=runLocalAssistantQuery("Show RFQs for BRF-999");
 const lookup=missing.blocks.find(item=>item.title==="RFQ lookup");
 assert.ok(lookup);
 assert.match(lookup.lines[0],/No matching RFQ/);
});

test("all six published agent-manifest sample queries work in local mode",()=>{
 const manifest=JSON.parse(readFileSync(resolve(repoRoot,"agent-manifest.json"),"utf8"));
 const queries=manifest.networks[0].sample_queries;
 assert.equal(queries.length,6);
 for(const q of queries){
  const res=runLocalAssistantQuery(q);
  assert.equal(res.ok,true,q);
  assert.match(res.notice,/NOT_VERIFIED/,q);
  assert.match(res.notice,/synthetic/i,q);
 }
 assert.equal(runLocalAssistantQuery(queries[0]).blocks.find(b=>b.title==="All sourcing briefs")?.lines.length,10);
 assert.ok(runLocalAssistantQuery(queries[1]).blocks.find(b=>b.title==="Supplier search results")?.lines.length>0);
 assert.ok(runLocalAssistantQuery(queries[2]).blocks.some(b=>b.lines.some(l=>l.includes("Weighted fit:"))));
 assert.ok(runLocalAssistantQuery(queries[3]).blocks.some(b=>b.title.includes("INR quotations")));
 assert.equal(runLocalAssistantQuery(queries[4]).blocks.find(b=>b.title==="RFQs for BRF-001")?.lines.length,3);
 assert.ok(runLocalAssistantQuery(queries[5]).blocks.some(b=>b.lines.some(l=>l.includes("Total synthetic records: 200"))));
});

test("index.html exposes agent-manifest discovery link and styles guard layout spacing and overflow",()=>{
 const html=readFileSync(resolve(repoRoot,"index.html"),"utf8");
 const css=readFileSync(resolve(repoRoot,"styles.css"),"utf8");
 assert.match(html,/<link\s+rel="agent-manifest"\s+type="application\/json"\s+href="\.\/agent-manifest\.json">/);
 assert.match(html,/SYNTHETIC DATA DEMO/);
 assert.match(css,/\.data-status\{[^}]*gap:/);
 assert.match(css,/\.pagination\{[^}]*gap:/);
 assert.match(css,/overflow-x:clip/);
 assert.match(css,/\.governance-results \.governance-table\{min-width:720px\}/);
});
