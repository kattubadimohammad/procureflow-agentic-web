import test from "node:test";
import assert from "node:assert/strict";
import {runLocalAssistantQuery} from "../src/domain/local-assistant.js";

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
 const result=runLocalAssistantQuery("Hello");
 assert.match(result.blocks[0].title,/capabilities/);
 assert.equal(runLocalAssistantQuery("").ok,false);
});
