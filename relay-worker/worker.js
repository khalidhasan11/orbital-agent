// Orbital relay — Cloudflare Worker + Durable Object (one-click deploy:
// `npx wrangler deploy` with wrangler.toml in this folder, free tier).
// Protocol identical to internal/relay Go server.
//
// Room-secret auth (v7.0 audit S1): the room id travels in the
// Muse-facing URL, so it is not a credential. Orbital-side endpoints
// (/orbital, /poll, /respond) require X-Orbital-Relay-Secret — an
// HMAC of the pairing token only Orbital knows. The first Orbital
// connection binds sha256(secret) in Durable Object storage (survives
// restarts); later connections must match. /mcp derives the expected
// verifier from the presented pairing token and, on mismatch, drops
// the binding/queue/WS and refuses to forward, so a hijacked binding
// can never drain envelopes (which carry the Bearer token). Setting
// the ORBITAL_RELAY_SECRET worker secret instead requires that exact
// value; it must equal Orbital's relay secret, so unset (token-derived
// binding) is the recommended mode.
//
// Envelope v2 (v7.7, mirrors internal/relay/envelope.go): a response
// body over 24 KiB arrives as sequenced kind="part" envelopes
// (part/parts 1-based, frameId groups one response, sha256 =
// whole-body hash, partSha256 = slice hash, 16 KiB slices). Parts
// are reassembled per pending id and the waiting /mcp request is
// answered only when every part is present and both hashes verify;
// a corrupt/missing part answers 502 explicitly, never a partial
// body. The final ack (kind="ack", status 200/502) goes back over
// the WebSocket, or as the /respond HTTP response on long-poll
// (202 = part accepted, more expected).
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function sha256Hex(s) { return hex(await crypto.subtle.digest("SHA-256", enc.encode(s))); }
async function roomFor(token) { return (await sha256Hex(token)).slice(0, 32); }
async function relaySecret(token) {
  const key = await crypto.subtle.importKey("raw", enc.encode(token),
    {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode("orbital-relay-room-secret-v1")));
}
function constEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const PART_SLICE_BYTES = 16 << 10;
const MAX_PARTS = 512;
const ASSEMBLY_TIMEOUT_MS = 30000;
const byteLen = (s) => enc.encode(s).length;
const isSha256Hex = (s) => typeof s === "string" && /^[0-9a-fA-F]{64}$/.test(s);
function ackEnvelope(env, status, body) {
  return {id: env.id, kind: "ack", frameId: env.frameId, part: env.part,
    parts: env.parts, sha256: env.sha256, status, body: body || ""};
}
// Mirror of Go validatePart: reason string, or "" when valid.
async function validatePart(env) {
  if (!env.frameId) return "missing frameId";
  if (!(env.parts >= 2 && env.parts <= MAX_PARTS)) return `parts ${env.parts} out of range`;
  if (!(env.part >= 1 && env.part <= env.parts)) return `part ${env.part} out of range 1..${env.parts}`;
  const n = byteLen(env.body || "");
  if (n === 0 || n > PART_SLICE_BYTES) return `part body ${n} bytes out of range`;
  if (!isSha256Hex(env.sha256)) return "missing/invalid whole-body sha256";
  if (!isSha256Hex(env.partSha256)) return "missing/invalid part sha256";
  if ((await sha256Hex(env.body)).toLowerCase() !== env.partSha256.toLowerCase())
    return `part ${env.part} sha256 mismatch`;
  return "";
}

export class OrbitalRoom {
  constructor(state, env) {
    this.state = state; this.env = env || {};
    this.ws = null; this.pending = new Map(); this.queue = [];
    this.assemblies = new Map(); this.ingestChain = Promise.resolve();
  }
  // bind=true registers the verifier on first use (WS, long-poll);
  // bind=false (/respond) requires an existing binding.
  async authOrbital(req, bind) {
    const secret = req.headers.get("X-Orbital-Relay-Secret") || "";
    if (secret.length < 16) return false;
    if (this.env.ORBITAL_RELAY_SECRET) {
      return constEq(await sha256Hex(secret), await sha256Hex(this.env.ORBITAL_RELAY_SECRET));
    }
    if (secret.length < 32) return false; // derived secrets are 64 hex chars
    const v = await sha256Hex(secret);
    const bound = await this.state.storage.get("verifier");
    if (bound) return constEq(v, bound);
    if (!bind) return false;
    await this.state.storage.put("verifier", v);
    return true;
  }
  // Serialize ingest: hash checks are async, and parts must be
  // applied in arrival order even across WS + /respond.
  ingestQueued(env, owner) {
    const run = () => this.ingest(env, owner);
    const p = this.ingestChain.then(run, run);
    this.ingestChain = p.catch(() => {});
    return p;
  }
  // Mirror of Go Server.ingestResponse. Returns {ack, code}: ack is
  // sent back to Orbital (WS final ack only; /respond returns it as
  // the HTTP response), code is the /respond HTTP status.
  async ingest(env, owner) {
    if (env.kind === "ack") return {ack: null, code: 204}; // acks flow relay->Orbital
    const pending = this.pending.get(env.id);
    if (!pending) {
      if (env.kind === "part")
        return {ack: ackEnvelope(env, 502, "relay reassembly failed: unknown or already-completed response id"), code: 502};
      return {ack: null, code: 204};
    }
    const deliver = (resp) => {
      this.pending.delete(env.id);
      const a = this.assemblies.get(env.id);
      if (a) { clearTimeout(a.timer); this.assemblies.delete(env.id); }
      pending.resolve(resp);
    };
    const fail = (reason) => {
      const body = "relay reassembly failed: " + reason;
      deliver({id: env.id, kind: "response", frameId: env.frameId, status: 502, body});
      return {ack: ackEnvelope(env, 502, body), code: 502};
    };
    if (env.kind !== "part") {
      if (env.sha256 && (!isSha256Hex(env.sha256) ||
          (await sha256Hex(env.body || "")).toLowerCase() !== env.sha256.toLowerCase())) {
        const body = "relay reassembly failed: response sha256 mismatch";
        deliver({id: env.id, kind: "response", frameId: env.frameId, status: 502, body});
        return {ack: ackEnvelope(env, 502, body), code: 502};
      }
      deliver(env);
      return {ack: null, code: 204};
    }
    const reason = await validatePart(env);
    if (reason) return fail(reason);
    const status = env.status || 200;
    let a = this.assemblies.get(env.id);
    if (!a) {
      a = {frameId: env.frameId, wholeSha: env.sha256, parts: env.parts,
        status, slices: new Map(), owner: owner || null, timer: null};
      a.timer = setTimeout(() => {
        if (this.assemblies.get(env.id) !== a) return;
        this.assemblies.delete(env.id);
        const p = this.pending.get(env.id);
        if (p) {
          this.pending.delete(env.id);
          p.resolve({id: env.id, kind: "response", frameId: a.frameId, status: 502,
            body: `relay reassembly failed: missing part(s): got ${a.slices.size} of ${a.parts}`});
        }
      }, ASSEMBLY_TIMEOUT_MS);
      this.assemblies.set(env.id, a);
    } else if (a.frameId !== env.frameId || a.parts !== env.parts ||
        a.wholeSha.toLowerCase() !== env.sha256.toLowerCase() || a.status !== status) {
      return fail("part frameId/parts/sha256/status disagrees with earlier parts");
    }
    if (a.slices.has(env.part)) {
      if (a.slices.get(env.part) !== env.body)
        return fail(`duplicate part ${env.part} with different body`);
    } else {
      a.slices.set(env.part, env.body);
    }
    if (a.slices.size === a.parts) {
      let body = "";
      for (let i = 1; i <= a.parts; i++) body += a.slices.get(i);
      if ((await sha256Hex(body)).toLowerCase() !== a.wholeSha.toLowerCase())
        return fail("whole-body sha256 mismatch");
      deliver({id: env.id, kind: "response", frameId: a.frameId, parts: a.parts,
        sha256: a.wholeSha, status: a.status, body});
      return {ack: ackEnvelope(env, 200, ""), code: 200};
    }
    if (env.part === env.parts)
      return fail(`missing part(s): got ${a.slices.size} of ${a.parts}`);
    return {ack: ackEnvelope(env, 202, ""), code: 202};
  }
  // WS dropped mid-assembly: fail that connection's partials 502.
  failAssemblies(owner) {
    for (const [id, a] of [...this.assemblies]) {
      if (a.owner !== owner) continue;
      clearTimeout(a.timer);
      this.assemblies.delete(id);
      const p = this.pending.get(id);
      if (p) {
        this.pending.delete(id);
        p.resolve({id, kind: "response", frameId: a.frameId, status: 502,
          body: "relay reassembly failed: relay connection lost during part reassembly"});
      }
    }
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/orbital") {
      if (!await this.authOrbital(req, true)) return new Response("unauthorized", {status: 401});
      if (req.headers.get("Upgrade") !== "websocket") return new Response("ws required", {status: 400});
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      server.accept();
      if (this.ws) try { this.ws.close(); } catch {}
      this.ws = server;
      server.addEventListener("message", async (ev) => {
        try {
          // Envelope JSON may arrive as a text or binary frame.
          let text = ev.data;
          if (text instanceof ArrayBuffer) text = new TextDecoder().decode(text);
          else if (typeof Blob !== "undefined" && text instanceof Blob) text = await text.text();
          const env = JSON.parse(text);
          const {ack} = await this.ingestQueued(env, server);
          if (ack && ack.status !== 202) server.send(JSON.stringify(ack));
        } catch {}
      });
      server.addEventListener("close", () => {
        if (this.ws === server) this.ws = null;
        this.failAssemblies(server);
      });
      return new Response(null, {status: 101, webSocket: client});
    }
    if (url.pathname === "/mcp" && req.method === "POST") {
      // X-Orbital-Verifier is set by the outer handler from the
      // verified pairing token (client-supplied values are overwritten).
      if (!this.env.ORBITAL_RELAY_SECRET) {
        const want = req.headers.get("X-Orbital-Verifier") || "";
        const bound = await this.state.storage.get("verifier");
        if (bound && !constEq(want, bound)) {
          await this.state.storage.delete("verifier");
          this.queue = [];
          for (const a of this.assemblies.values()) clearTimeout(a.timer);
          this.assemblies.clear();
          if (this.ws) { try { this.ws.close(); } catch {} this.ws = null; }
          return new Response("relay room binding mismatch; Orbital must reconnect", {status: 502});
        }
        if (!bound && want) await this.state.storage.put("verifier", want);
      }
      const body = await req.text();
      const env = {id: crypto.randomUUID(), auth: req.headers.get("Authorization") || "", body};
      if (!this.ws && this.queue.length >= 16)
        return new Response("orbital offline (queue full)", {status: 503});
      const answer = new Promise((resolve) => this.pending.set(env.id, {resolve}));
      if (this.ws) this.ws.send(JSON.stringify(env)); else this.queue.push(env);
      const timeout = new Promise((res) => setTimeout(() => res(null), 55000));
      const resp = await Promise.race([answer, timeout]);
      if (!resp) {
        this.pending.delete(env.id);
        this.queue = this.queue.filter(e => e.id !== env.id);
        const a = this.assemblies.get(env.id);
        if (a) { // parts arrived but never completed: explicit 502
          clearTimeout(a.timer);
          this.assemblies.delete(env.id);
          return new Response("relay reassembly failed: missing part(s)", {status: 502});
        }
        return new Response("orbital did not answer", {status: 504});
      }
      return new Response(resp.body, {status: resp.status || 200, headers: {"Content-Type": "application/json"}});
    }
    if (url.pathname === "/poll") {
      if (!await this.authOrbital(req, true)) return new Response("unauthorized", {status: 401});
      const deadline = Date.now() + 25000;
      while (Date.now() < deadline) {
        if (this.queue.length) return Response.json(this.queue.shift());
        await new Promise(r => setTimeout(r, 200));
      }
      return new Response(null, {status: 204});
    }
    if (url.pathname === "/respond" && req.method === "POST") {
      if (!await this.authOrbital(req, false)) return new Response("unauthorized", {status: 401});
      const env = await req.json();
      // Same part reassembly as WS: 202 part accepted, 200 + ack
      // complete/verified, 502 + ack failed; single/unknown 204.
      const {ack, code} = await this.ingestQueued(env, null);
      if (!ack) return new Response(null, {status: code});
      return Response.json(ack, {status: code});
    }
    return new Response("not found", {status: 404});
  }
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/healthz") return new Response("orbital-relay-ok");
    const room = url.searchParams.get("room") || "";
    if (!room) return new Response("unauthorized", {status: 401});
    const headers = new Headers(req.headers);
    headers.delete("X-Orbital-Verifier"); // internal only, set below
    if (url.pathname === "/mcp") {
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/, "");
      if (!token || !constEq(await roomFor(token), room))
        return new Response("unauthorized", {status: 401});
      headers.set("X-Orbital-Verifier", await sha256Hex(await relaySecret(token)));
    }
    if (url.pathname === "/orbital" && req.headers.get("X-Orbital-Room") !== room)
      return new Response("unauthorized", {status: 401});
    const id = env.ORBITAL_ROOM.idFromName(room);
    return env.ORBITAL_ROOM.get(id).fetch(new Request(req, {headers}));
  }
};
