const [HeliumAngel, hgpu] = (() => {
  const td = new TextDecoder(), OP = { HELLO: 1, BUF_PUT: 2, PIPE_SPV: 3, BATCH_RUN: 4, BUF_FETCH: 5, BUF_FREE: 7, GFX_STREAM: 8 }, DEF_URL = 'ws://127.0.0.1:17777', CHUNK = 33554432, LIM32 = 0x7fffffff;
  const u8Of = v => { if (!v) return new Uint8Array(0); if (typeof v === 'string') { const b = atob(v), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; } return v instanceof Uint8Array ? v : ArrayBuffer.isView(v) ? new Uint8Array(v.buffer, v.byteOffset, v.byteLength) : new Uint8Array(v); };
  const hdr = (b, op, fl, aux, id) => { const q = new DataView(b.buffer, b.byteOffset, b.byteLength); b[0] = op; b[1] = fl; q.setUint16(2, aux, true); q.setUint32(4, id, true); return q; };
  function connect(url = globalThis.HELIUM_ANGEL_URL || DEF_URL, timeoutMs = 1700) {
    return new Promise((res, rej) => {
      const WS = globalThis.WebSocket; if (!WS) { rej(new Error('WebSocket unavailable')); return; }
      let ws, done = false, nextReq = 1, nextBuf = 1, nextPipe = 1; const pend = new Map(), kmap = new WeakMap();
      const failAll = e => { for (const [, p] of pend) p.no(e); pend.clear(); };
      const timer = setTimeout(() => { if (!done) { done = true; try { ws?.close(); } catch {} rej(new Error('HeliumAngel connect timeout')); } }, timeoutMs);
      try { ws = new WS(url); ws.binaryType = 'arraybuffer'; } catch (e) { clearTimeout(timer); rej(e); return; }
      const rpc = (buf, op, fl = 0, aux = 0) => new Promise(( ok, no ) => { if (ws.readyState !== 1) { no(new Error('HeliumAngel socket closed')); return; } const id = nextReq++; hdr(buf, op, fl, aux, id); pend.set(id, { ok, no }); ws.send(buf); });
      ws.onmessage = ev => { const ab = ev.data instanceof ArrayBuffer ? ev.data : u8Of(ev.data).slice().buffer, q = new DataView(ab); if (ab.byteLength < 8) return; const st = q.getUint8(1), aux = q.getUint16(2, true), id = q.getUint32(4, true), p = pend.get(id); if (!p) return; pend.delete(id); st ? p.no(new Error(`HeliumAngel op ${q.getUint8(0)} failed (${st})`)) : p.ok({ ab, q, aux }); };
      ws.onerror = () => { const e = new Error('HeliumAngel WebSocket error'); if (!done) { done = true; clearTimeout(timer); rej(e); } failAll(e); };
      ws.onclose = () => { const e = new Error('HeliumAngel disconnected'); if (!done) { done = true; clearTimeout(timer); rej(e); } failAll(e); };
      const cl = {
        url, OP, info: null, kmap, ws,
        reserveBuf: () => nextBuf++, reservePipe: () => nextPipe++,
        hello: async () => { const { ab, q, aux } = await rpc(new Uint8Array(8), OP.HELLO), vram = Number(q.getBigUint64(8, true)), vk = q.getUint32(16, true), vendorId = q.getUint32(20, true), name = td.decode(new Uint8Array(ab, 24, aux)); return (cl.info = { name, vram, vkVersion: vk, vkString: `${vk >>> 22}.${(vk >>> 12) & 1023}.${vk & 4095}`, vendorId }); },
        alloc: async (size, id = nextBuf++) => { const b = new Uint8Array(32), q = new DataView(b.buffer); q.setUint32(8, id, true); q.setBigUint64(16, BigInt(size), true); await rpc(b, OP.BUF_PUT); return id; },
        put: async (id, data, offset = 0, allocSize = 0) => { const bid = id || nextBuf++, s = u8Of(data), tot = BigInt(allocSize || (s.byteLength ? Number(offset) + s.byteLength : 16)); if (!s.byteLength) { await cl.alloc(tot, bid); return bid; } for (let o = 0; o < s.byteLength; o += CHUNK) { const sl = s.subarray(o, Math.min(o + CHUNK, s.byteLength)), b = new Uint8Array(32 + sl.byteLength), q = new DataView(b.buffer); q.setUint32(8, bid, true); q.setUint32(12, sl.byteLength, true); q.setBigUint64(16, o === 0 ? tot : 0n, true); q.setBigUint64(24, BigInt(offset) + BigInt(o), true); b.set(sl, 32); await rpc(b, OP.BUF_PUT); } return bid; },
        pipe: async (id, code, nb = 0) => { const pid = id || nextPipe++, s = u8Of(code), b = new Uint8Array(16 + s.byteLength), q = new DataView(b.buffer); q.setUint32(8, pid, true); q.setUint32(12, s.byteLength, true); b.set(s, 16); const r = await rpc(b, OP.PIPE_SPV, 0, nb); return { id: pid, nb: r.aux, wg: [r.q.getUint32(8, true), r.q.getUint16(12, true), r.q.getUint16(14, true)] }; },
        batch: async list => { let sz = 12; const norm = list.map(x => { const p = Array.isArray(x) ? x[0] : x.pipe, g = Array.isArray(x) ? x[1] : x.groups, u = u8Of(Array.isArray(x) ? x[2] : x.ubo), bs = Array.isArray(x) ? x[3] : x.bufs, gx = typeof g === 'number' ? g : g[0] || 1, gy = typeof g === 'number' ? 1 : g[1] || 1, gz = typeof g === 'number' ? 1 : g[2] || 1, au = (u.byteLength + 3) & ~3; sz += 20 + bs.length * 4 + au; return [p, gx, gy, gz, u, au, bs]; }); const b = new Uint8Array(sz), q = new DataView(b.buffer); q.setUint32(8, norm.length, true); let o = 12; for (const [p, gx, gy, gz, u, au, bs] of norm) { q.setUint32(o, p, true); q.setUint32(o + 4, gx, true); q.setUint32(o + 8, gy, true); q.setUint32(o + 12, gz, true); q.setUint16(o + 16, u.byteLength, true); q.setUint16(o + 18, bs.length, true); o += 20; for (let i = 0; i < bs.length; i++, o += 4) q.setUint32(o, typeof bs[i] === 'number' ? bs[i] : bs[i].angelBuf, true); b.set(u, o); o += au; } const r = await rpc(b, OP.BATCH_RUN); return { count: norm.length, gpuNs: Number(r.q.getBigUint64(8, true)) }; },
        run: (pipe, groups, ubo, bufs) => cl.batch([{ pipe, groups, ubo, bufs }]),
        fetch: async (id, byteLen, offset = 0, Type = Uint8Array) => { const bid = typeof id === 'number' ? id : id.angelBuf, b = new Uint8Array(24), q = new DataView(b.buffer); q.setUint32(8, bid, true); q.setUint32(12, byteLen, true); q.setBigUint64(16, BigInt(offset), true); const { ab } = await rpc(b, OP.BUF_FETCH), slice = ab.slice(8, 8 + byteLen); return Type === ArrayBuffer ? slice : new Type(slice); },
        free: async id => { const bid = typeof id === 'number' ? id : id?.angelBuf; if (!bid) return; const b = new Uint8Array(12); new DataView(b.buffer).setUint32(8, bid, true); await rpc(b, OP.BUF_FREE); },
        gfxStream: pay => rpc(pay, OP.GFX_STREAM),
        close: () => { try { ws.close(); } catch {} }
      };
      ws.onopen = () => { cl.hello().then(() => { if (!done) { done = true; clearTimeout(timer); res(cl); } }, e => { if (!done) { done = true; clearTimeout(timer); rej(e); } }); };
    });
  }
  let devP = null, angP = null;
  const sharedAngel = opt => angP || (angP = connect(opt?.url, opt?.timeoutMs).catch(e => { angP = null; throw e; }));
  const cache = new WeakMap(), wg2 = c => [Math.min(c, 65535), Math.max(1, Math.ceil(c / 65535))];
  const pack = (K, v) => { if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return u8Of(v); const u0 = K.uniform || []; if (!u0.length) return new Uint8Array(0); const b = new ArrayBuffer(Math.max(16, Math.ceil(u0.length * 4 / 16) * 16)), u = new Uint32Array(b), f = new Float32Array(b), s = new Int32Array(b); u0.forEach(([nm, t], i) => { const x = v[nm]; if (x === undefined) throw new Error('missing uniform ' + nm); t === 'f32' ? f[i] = x : t === 'i32' ? s[i] = x : u[i] = t === 'bool' ? (x ? 1 : 0) : x >>> 0; }); return new Uint8Array(b); };
  const device = (opt = {}) => opt.fresh ? mkDev(opt) : (devP || (devP = mkDev(opt).catch(e => { devP = null; throw e; })));
  async function mkDev(opt = {}) {
    const need = opt.minBufferSize || 0;
    if (!opt.angel && globalThis.navigator?.gpu) {
      const a = await navigator.gpu.requestAdapter({ powerPreference: opt.power || 'high-performance' }).catch(() => null);
      if (a && need <= a.limits.maxBufferSize && need <= a.limits.maxStorageBufferBindingSize && need <= LIM32) {
        const l = a.limits, d = await a.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: l.maxStorageBufferBindingSize, maxBufferSize: l.maxBufferSize } });
        d.lost.then(() => { if (devP) devP = null; }); d.angelUrl = opt.url; return d;
      }
    }
    const cl = await (opt.fresh ? connect(opt.url, opt.timeoutMs) : sharedAngel(opt));
    return { isAngel: true, angel: cl, info: cl.info, limits: { maxBufferSize: cl.info.vram, maxStorageBufferBindingSize: cl.info.vram }, close: () => { if (opt.fresh) cl.close(); } };
  }
  const kernel = (d, K) => {
    if (d?.isAngel) { let k = d.angel.kmap.get(K); if (k) return k; const code = K.spv || K.gshd || K.blob; if (!code) throw new Error('kernel has no spv or gshd for HeliumAngel'); const pid = d.angel.reservePipe(), ready = d.angel.pipe(pid, code, K.buffers?.length || 0).then(r => (k.wg = K.wg || r.wg[0] || 64, r)); k = { K, id: pid, wg: K.wg || 64, ready }; d.angel.kmap.set(K, k); return k; }
    let m = cache.get(d); if (!m) cache.set(d, m = new Map()); let k = m.get(K); if (k) return k;
    const mod = d.createShaderModule({ code: K.wgsl }); k = { K, mod, pipe: d.createComputePipeline({ layout: 'auto', compute: { module: mod, entryPoint: 'main' } }), ubs: new Map() }; m.set(K, k); return k;
  };
  const check = async (d, K) => d?.isAngel ? (await kernel(d, K).ready, []) : (await kernel(d, K).mod.getCompilationInfo()).messages.filter(x => x.type === 'error').map(x => x.lineNum + ':' + x.linePos + ' ' + x.message);
  const mkAngelBuf = (cl, data, sz) => { const id = cl.reserveBuf(), ready = typeof data === 'number' || typeof data === 'bigint' ? cl.alloc(sz, id) : cl.put(id, data, 0, sz); return { angelBuf: id, size: sz, angel: cl, ready, destroy: () => cl.free(id) }; };
  const buffer = (d, data, extra = 0) => {
    const sz = typeof data === 'number' ? data * 4 : typeof data === 'bigint' ? Number(data) : data.byteLength;
    if (d?.isAngel) return mkAngelBuf(d.angel, data, sz);
    if (sz > LIM32 || sz > d.limits.maxBufferSize || sz > d.limits.maxStorageBufferBindingSize) return sharedAngel({ url: d.angelUrl }).then(cl => { d.angel = cl; return mkAngelBuf(cl, data, sz); });
    const U = GPUBufferUsage, B = d.createBuffer({ size: Math.max(16, Math.ceil(sz / 16) * 16), usage: U.STORAGE | U.COPY_DST | U.COPY_SRC | extra });
    if (typeof data !== 'number' && typeof data !== 'bigint') d.queue.writeBuffer(B, 0, u8Of(data));
    return B;
  };
  const bind = (d, K, v = {}, bufs = {}, key = '') => {
    if (d?.isAngel || Array.isArray(bufs) && bufs[0]?.angelBuf || bufs && Object.values(bufs)[0]?.angelBuf) { const ubo = pack(K, v), bs = Array.isArray(bufs) ? bufs : (K.buffers || []).map(([n]) => { const B = bufs[n]; if (!B) throw new Error('missing buffer ' + n); return B; }); return { isAngel: true, ubo, bufs: bs }; }
    const k = kernel(d, K), U = GPUBufferUsage; let ub = null;
    if (K.uniform?.length) { const data = pack(K, v), uk = key + JSON.stringify(K.uniform.map(([n]) => v[n])); ub = k.ubs.get(uk); if (!ub) { ub = d.createBuffer({ size: data.byteLength, usage: U.UNIFORM | U.COPY_DST }); k.ubs.set(uk, ub); } d.queue.writeBuffer(ub, 0, data); }
    const es = (K.buffers || []).map(([n], i) => { const B = bufs[n]; if (!B) throw new Error('missing buffer ' + n); return { binding: i + 1, resource: { buffer: B } }; });
    if (ub) es.unshift({ binding: 0, resource: { buffer: ub } });
    return d.createBindGroup({ layout: k.pipe.getBindGroupLayout(0), entries: es });
  };
  const dispatch = (pass, d, K, count, group) => {
    const k = kernel(d, K), [x, y] = wg2(Math.ceil(count / (K.wg || k.wg || 64)));
    if (pass?.angelList) { pass.angelList.push({ pipe: k.id, groups: [x, y, 1], ubo: group.ubo, bufs: group.bufs, ready: k.ready }); return; }
    pass.setPipeline(k.pipe); pass.setBindGroup(0, group); pass.dispatchWorkgroups(x, y);
  };
  const batch = async (d, fn) => {
    if (d?.isAngel) { const pass = { angelList: [] }; await fn(pass); for (const x of pass.angelList) await x.ready; return d.angel.batch(pass.angelList); }
    const e = d.createCommandEncoder(), p = e.beginComputePass(); await fn(p); p.end(); d.queue.submit([e.finish()]); await d.queue.onSubmittedWorkDone();
  };
  const run = async (d, K, count, v = {}, bufs = {}) => {
    const g0 = bind(d, K, v, bufs);
    if (d?.isAngel || g0?.isAngel) { const cl = d?.angel || g0.bufs[0].angel, k = kernel(d?.isAngel ? d : { isAngel: true, angel: cl }, K); await k.ready; for (const b of g0.bufs) if (b?.ready) await b.ready; const [x, y] = wg2(Math.ceil(count / (K.wg || k.wg || 64))); return cl.batch([{ pipe: k.id, groups: [x, y, 1], ubo: g0.ubo, bufs: g0.bufs }]); }
    const e = d.createCommandEncoder(), p = e.beginComputePass(); dispatch(p, d, K, count, g0); p.end(); d.queue.submit([e.finish()]); await d.queue.onSubmittedWorkDone();
  };
  const read = async (d, B, Type = Float32Array, offset = 0, byteLen = B.size) => {
    if (B?.angelBuf) { if (B.ready) await B.ready; return B.angel.fetch(B, byteLen, offset, Type); }
    const U = GPUBufferUsage, R0 = d.createBuffer({ size: byteLen, usage: U.MAP_READ | U.COPY_DST }), e = d.createCommandEncoder();
    e.copyBufferToBuffer(B, offset, R0, 0, byteLen); d.queue.submit([e.finish()]); await R0.mapAsync(GPUMapMode.READ);
    const o = new Type(R0.getMappedRange().slice(0)); R0.unmap(); R0.destroy(); return o;
  };
  const HA = { connect, OP, DEFAULT_URL: DEF_URL }, HG = { device, kernel, check, pack, buffer, bind, dispatch, batch, run, read };
  if (typeof globalThis !== 'undefined') { globalThis.HeliumAngel = HA; globalThis.hgpu = HG; }
  return [HA, HG];
})();
export { HeliumAngel, hgpu };
