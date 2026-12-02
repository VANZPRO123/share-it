import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../infrastructure/cloudflare-worker/worker.js';

const origin = 'https://vanzpro123.github.io';
const env = { ALLOWED_ORIGIN: origin, APPS_SCRIPT_URL: 'https://script.google.com/macros/s/test-deployment/exec' };
const req = (method='POST', body={method:'getData',args:[]}, headers={}) => new Request('https://shareit-api.test/', {
  method, headers: { Origin: origin, ...(method==='POST' ? {'Content-Type':'application/json'} : {}), ...headers },
  ...(method==='POST' ? { body: JSON.stringify(body) } : {})
});

test('OPTIONS returns CORS preflight', async () => {
  const res = await worker.fetch(req('OPTIONS'), env);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), origin);
});

test('rejects foreign origin', async () => {
  const res = await worker.fetch(req('POST', {}, {Origin:'https://evil.example'}), env);
  assert.equal(res.status, 403);
});

test('rejects non-POST method', async () => {
  const res = await worker.fetch(req('GET'), env);
  assert.equal(res.status, 405);
});

test('rejects unknown API method', async () => {
  const res = await worker.fetch(req('POST', {method:'runArbitraryCode',args:[]}), env);
  assert.equal(res.status, 400);
});

test('requires configured Apps Script deployment', async () => {
  const res = await worker.fetch(req(), {ALLOWED_ORIGIN:origin});
  assert.equal(res.status, 500);
});

test('forwards Apps Script JSON redirect response', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({url:String(url),options});
    if (calls.length === 1) return new Response(null,{status:302,headers:{Location:'https://script.googleusercontent.com/macros/echo?test=1'}});
    return new Response(JSON.stringify({success:true,data:{total:7}}),{status:200});
  };
  try {
    const res = await worker.fetch(req(), env);
    assert.equal(res.status,200);
    assert.deepEqual(await res.json(),{success:true,data:{total:7}});
    assert.equal(calls.length,2);
    assert.equal(calls[1].options.method,'GET');
  } finally { globalThis.fetch = originalFetch; }
});

test('returns 502 when upstream response is not JSON', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('<html>error</html>',{status:200});
  try {
    const res = await worker.fetch(req(), env);
    assert.equal(res.status,502);
    assert.equal((await res.json()).success,false);
  } finally { globalThis.fetch = originalFetch; }
});


test('rejects redirect to an unexpected host', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(null,{status:302,headers:{Location:'https://evil.example/collect'}});
  try {
    const res = await worker.fetch(req(), env);
    assert.equal(res.status,502);
    assert.match((await res.json()).error,/host redirect/i);
  } finally { globalThis.fetch = originalFetch; }
});

test('rejects excessive API arguments', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response('{}'); };
  try {
    const res = await worker.fetch(req('POST',{method:'getData',args:[1,2,3,4,5]}), env);
    assert.equal(res.status,400);
    assert.equal(called,false);
  } finally { globalThis.fetch = originalFetch; }
});

test('rejects malformed JSON without calling Apps Script', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response('{}'); };
  try {
    const malformed = new Request('https://shareit-api.test/', {
      method:'POST', headers:{Origin:origin,'Content-Type':'application/json'}, body:'{bad json'
    });
    const res = await worker.fetch(malformed, env);
    assert.equal(res.status,400);
    assert.equal(called,false);
  } finally { globalThis.fetch = originalFetch; }
});

test('rejects oversized requests before upstream call', async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; return new Response('{}'); };
  try {
    const oversized = new Request('https://shareit-api.test/', {
      method:'POST', headers:{Origin:origin,'Content-Type':'application/json'},
      body:JSON.stringify({method:'getData',args:[],padding:'x'.repeat(70*1024)})
    });
    const res = await worker.fetch(oversized, env);
    assert.equal(res.status,413);
    assert.equal(called,false);
  } finally { globalThis.fetch = originalFetch; }
});

test('rejects a second redirect after the approved Googleusercontent hop', async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    if (calls === 1) return new Response(null,{status:302,headers:{Location:'https://script.googleusercontent.com/macros/echo?test=1'}});
    return new Response(null,{status:302,headers:{Location:'https://evil.example/redirect'}});
  };
  try {
    const res = await worker.fetch(req(), env);
    assert.equal(res.status,502);
    assert.match((await res.json()).error,/Redirect lanjutan/);
    assert.equal(calls,2);
  } finally { globalThis.fetch = originalFetch; }
});
