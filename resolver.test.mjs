import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,respond} from './resolver.mjs';
const show=(p,c,m='GET')=>respond(new Request('http://localhost'+p,{method:m}),compile(c));
const direct=(destination)=>({a:{name:'A',mode:'direct',destination}});
test('same printed URL follows edited destination and does not cache',()=>{
  for (const url of ['https://example.com/old','https://example.com/new']){
    const r=show('/c/a',direct(url)); assert.equal(r.status,302); assert.equal(r.headers.get('location'),url); assert.equal(r.headers.get('cache-control'),'no-store');
  }
});
test('a visitor query cannot override the configured destination',()=>{
  assert.equal(show('/c/a?url=https://example.org/',direct('https://example.com/')).headers.get('location'),'https://example.com/');
});
test('hub escapes title and hides omitted links',async()=>{
  const body=await show('/c/a',{a:{name:'<Sample>',mode:'page',links:{review:'https://example.com/r?a=1&b=2'}}}).text();
  assert.match(body,/&lt;Sample&gt;/); assert.match(body,/a=1&amp;b=2/); assert.match(body,/Leave a review/); assert.doesNotMatch(body,/Contact the shop/);
});
test('paused, missing and malformed IDs have no redirect',async()=>{
  const cards={a:{name:'A',mode:'paused'}};
  const paused=show('/c/a',cards); assert.equal(paused.status,200); assert.equal(paused.headers.get('location'),null);
  assert.equal(show('/c/b',cards).status,404); assert.equal(show('/c/a%2Fb',cards).status,404);
});
test('non-HTTPS and credential URLs are rejected',()=>{
  for(const v of ['http://example.com','mailto:demo@example.com','https://u:p@example.com']) assert.throws(()=>compile(direct(v)));
});
test('HEAD preserves headers without a response body',async()=>{
  const r=show('/c/missing',{},'HEAD'); assert.equal(r.status,404); assert.equal(await r.text(),'');
});
test('POST cannot write to the public resolver',()=>{
  const r=show('/c/a',direct('https://example.com/'),'POST');assert.equal(r.status,405);
});
