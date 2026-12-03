function sdlgpu(R) {
  const N = Number, td = new TextDecoder(), te = new TextEncoder(), O = new Map(), u8 = R.u8, dv = R.dv, i32 = R.i32, u32 = R.u32, f32 = R.f32, RING = 1 << 20, files = R.files;
  let nid = 1, GL = null, HE = null, dev = null, info = null, CM = false, err = '', spage = 0, tring = 0, raf = 0, clip = '', textOn = false, focusW = null, inside = false, gx = 0, gy = 0, gb = 0, uev = 0x8000, nfail = 0;
  const evq = [], ring = [], waits = [], bgc = new Map(), sm = {}, bp = {};
  const nh = o => { const i = nid++; O.set(i, o); return BigInt(i); }, g = h => O.get(N(h)), dropH = h => { O.delete(N(h)); }, del = h => { O.delete(N(h)); bgc.clear(); };
  const r32 = (p, o) => dv().getUint32(N(p) + o, true), s32 = (p, o) => dv().getInt32(N(p) + o, true), rf = (p, o) => dv().getFloat32(N(p) + o, true), r64 = (p, o) => N(dv().getBigUint64(N(p) + o, true));
  const w32 = (p, o, v) => dv().setInt32(N(p) + o, v, true), wf = (p, o, v) => dv().setFloat32(N(p) + o, v, true), w64 = (p, o, v) => dv().setBigUint64(N(p) + o, BigInt(v), true);
  const cs = p => { p = N(p); if (!p) return ''; const m = u8(); let e = p; while (m[e]) e++; return td.decode(m.subarray(p, e)); };
  const page = () => spage || (spage = R.mmap(65536));
  const cstr = (k, s, cap = 1024) => { const b = te.encode(s).subarray(0, cap - 1), p = page() + k; u8().set(b, p); u8()[p + b.length] = 0; return BigInt(p); };
  const fail = (m, r = 0n) => { err = m; return r; };
  const al = (n, a) => Math.ceil(n / a) * a;
  const F = {}; '2 r8unorm 1,3 rg8unorm 2,4 rgba8unorm 4,8 rgb10a2unorm 4,12 bgra8unorm 4,13 bc1-rgba-unorm 8,15 bc3-rgba-unorm 16,16 bc4-r-unorm 8,17 bc5-rg-unorm 16,18 bc7-rgba-unorm 16,54 bc1-rgba-unorm-srgb 8,56 bc3-rgba-unorm-srgb 16,57 bc7-rgba-unorm-srgb 16,21 r8snorm 1,22 rg8snorm 2,23 rgba8snorm 4,27 r16float 2,28 rg16float 4,29 rgba16float 8,30 r32float 4,31 rg32float 8,32 rgba32float 16,33 rg11b10ufloat 4,34 r8uint 1,35 rg8uint 2,36 rgba8uint 4,37 r16uint 2,38 rg16uint 4,39 rgba16uint 8,40 r32uint 4,41 rg32uint 8,42 rgba32uint 16,43 r8sint 1,44 rg8sint 2,45 rgba8sint 4,46 r16sint 2,47 rg16sint 4,48 rgba16sint 8,49 r32sint 4,50 rg32sint 8,51 rgba32sint 16,52 rgba8unorm-srgb 4,53 bgra8unorm-srgb 4,58 depth16unorm 2,59 depth24plus 4,60 depth32float 4,61 depth24plus-stencil8 4,62 depth32float-stencil8 8'.split(',').forEach(s => { const [k, f, b] = s.split(' '); F[k] = [f, +b]; });
  const VF = [, 'sint32', 'sint32x2', 'sint32x3', 'sint32x4', 'uint32', 'uint32x2', 'uint32x3', 'uint32x4', 'float32', 'float32x2', 'float32x3', 'float32x4', 'sint8x2', 'sint8x4', 'uint8x2', 'uint8x4', 'snorm8x2', 'snorm8x4', 'unorm8x2', 'unorm8x4', 'sint16x2', 'sint16x4', 'uint16x2', 'uint16x4', 'snorm16x2', 'snorm16x4', 'unorm16x2', 'unorm16x4', 'float16x2', 'float16x4'];
  const CMP = [, 'never', 'less', 'equal', 'less-equal', 'greater', 'not-equal', 'greater-equal', 'always'], BF = [, 'zero', 'one', 'src', 'one-minus-src', 'dst', 'one-minus-dst', 'src-alpha', 'one-minus-src-alpha', 'dst-alpha', 'one-minus-dst-alpha', 'constant', 'one-minus-constant', 'src-alpha-saturated'], BO = [, 'add', 'subtract', 'reverse-subtract', 'min', 'max'];
  const dead = []; let live = 0;
  const TOPO = ['triangle-list', 'triangle-strip', 'line-list', 'line-strip', 'point-list'], DIM = ['2d', 'cube', '3d', '2d-array', 'cube-array'], SFMT = { 1: 'rgba32float', 2: 'rgba16float', 3: 'r32float', 4: 'rgba8unorm', 6: 'rg32float', 7: 'rg16float', 9: 'r16float', 32: 'rgba8uint', 33: 'r32uint' };
  const MS = n => n > 0 && !CM ? 4 : 1;
  const sl = (w, i, ps) => { const a = []; let d = 0, st = i; for (; i < w.length; i++) { const c = w[i]; if (c === '(' || c === '[' || ps && c === '<') d++; else if (c === ')' || c === ']' || ps && c === '>' && w[i - 1] !== '-') { if (!d) break; d--; } else if (c === ',' && !d) { a.push(w.slice(st, i)); st = i + 1; } } a.push(w.slice(st, i)); return [a.map(x => x.trim()).filter((x, k, A) => x || k < A.length - 1), i]; };
const sp = w => { const F = {}, GL = new Set([...w.matchAll(/var\s+(\w+)\s*:\s*(?:texture|sampler)\w*/g)].map(x => x[1])), fre = /\bfn\s+(\w+)\s*\(/g; let m; while ((m = fre.exec(w))) { const [pa, e] = sl(w, fre.lastIndex, 1), ps = pa.map(x => [x.split(':')[0].trim(), /:\s*(?:texture|sampler)/.test(x), x]); if (!ps.some(p => p[1])) continue; const b0 = w.indexOf('{', e); let d = 0, i = b0; for (; i < w.length; i++) { if (w[i] === '{') d++; else if (w[i] === '}' && !--d) break; } F[m[1]] = { ps, sig: w.slice(e + 1, b0), body: w.slice(b0, i + 1) }; } const ks = Object.keys(F); if (!ks.length) return w; const nf = new Set(); let ch = true; while (ch) { ch = false; const cre = new RegExp('(?<!fn\\s+)\\b(' + ks.join('|') + ')\\s*\\(', 'g'); let o = '', at = 0, ad = ''; while ((m = cre.exec(w))) { const f = F[m[1]], [a, e] = sl(w, cre.lastIndex, 0); if (a.length !== f.ps.length || f.ps.some((p, k) => p[1] && !GL.has(a[k]))) continue; const key = m[1] + '__' + f.ps.map((p, k) => p[1] ? a[k] : '').filter(Boolean).join('__'); if (!nf.has(key)) { nf.add(key); ch = true; let b = f.body; for (const [k, p] of f.ps.entries()) if (p[1]) b = b.replace(new RegExp('\\b' + p[0] + '\\b', 'g'), a[k]); ad += '\nfn ' + key + '(' + f.ps.filter(p => !p[1]).map(p => p[2]).join(', ') + ')' + f.sig + b; } o += w.slice(at, m.index) + key + '(' + a.filter((x, k) => !f.ps[k][1]).join(', ') + ')'; at = e + 1; cre.lastIndex = at; } w = o + w.slice(at) + ad; } return w; };
const cw = w => { if (!CM) return w; w = sp(w); const cv = new Set(); w = w.replace(/(\w+)\s*:\s*texture_cube_array<f32>/g, (m, n) => (cv.add(n), n + ': texture_cube<f32>')).replaceAll('@interpolate(flat)', '@interpolate(flat, either)'); if (!cv.size) return w; const re = /(textureSample(?:Level|Grad|Bias)?)\(\s*(\w+)\s*,|textureNumLayers\(\s*(\w+)\s*\)/g; let o = '', at = 0, m; while ((m = re.exec(w))) { if (m[3]) { if (cv.has(m[3])) { o += w.slice(at, m.index) + '1'; at = re.lastIndex; } continue; } if (!cv.has(m[2])) continue; let i = m.index + m[1].length + 1, d = 0, st = i; const a = []; for (; i < w.length; i++) { const c = w[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') { if (!d) break; d--; } else if (c === ',' && !d) { a.push(w.slice(st, i)); st = i + 1; } } a.push(w.slice(st, i)); a.splice(3, 1); o += w.slice(at, m.index) + m[1] + '(' + a.join(',') + ')'; at = i + 1; re.lastIndex = at; } return o + w.slice(at); };
  const SC = ',,,,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,1,2,3,4,5,6,7,8,9,0,Return,Escape,Backspace,Tab,Space,-,=,[,],\\,#,;,\',`,{,.,/,CapsLock,F1,F2,F3,F4,F5,F6,F7,F8,F9,F10,F11,F12,PrintScreen,ScrollLock,Pause,Insert,Home,PageUp,Delete,End,PageDown,Right,Left,Down,Up,Numlock,Keypad /,Keypad *,Keypad -,Keypad +,Keypad Enter,Keypad 1,Keypad 2,Keypad 3,Keypad 4,Keypad 5,Keypad 6,Keypad 7,Keypad 8,Keypad 9,Keypad 0,Keypad .,NonUSBackslash,Application,Power,Keypad =,F13,F14,F15,F16,F17,F18,F19,F20,F21,F22,F23,F24'.split(',').map(s => s === '{' ? ',' : s);
  SC[270] = 'AC Back';
  const SCX = { 224: 'Left Ctrl', 225: 'Left Shift', 226: 'Left Alt', 227: 'Left GUI', 228: 'Right Ctrl', 229: 'Right Shift', 230: 'Right Alt', 231: 'Right GUI' }; Object.entries(SCX).forEach(([k, v]) => SC[k] = v);
  const CODE = { Enter: 40, Escape: 41, Backspace: 42, Tab: 43, Space: 44, Minus: 45, Equal: 46, BracketLeft: 47, BracketRight: 48, Backslash: 49, Semicolon: 51, Quote: 52, Backquote: 53, Comma: 54, Period: 55, Slash: 56, CapsLock: 57, PrintScreen: 70, ScrollLock: 71, Pause: 72, Insert: 73, Home: 74, PageUp: 75, Delete: 76, End: 77, PageDown: 78, ArrowRight: 79, ArrowLeft: 80, ArrowDown: 81, ArrowUp: 82, NumLock: 83, NumpadDivide: 84, NumpadMultiply: 85, NumpadSubtract: 86, NumpadAdd: 87, NumpadEnter: 88, NumpadDecimal: 99, IntlBackslash: 100, ContextMenu: 101, NumpadEqual: 103, ControlLeft: 224, ShiftLeft: 225, AltLeft: 226, MetaLeft: 227, ControlRight: 228, ShiftRight: 229, AltRight: 230, MetaRight: 231 };
  const scOf = c => CODE[c] ?? (/^Key[A-Z]$/.test(c) ? c.charCodeAt(3) - 61 : /^Digit\d$/.test(c) ? (+c[5] + 9) % 10 + 30 : /^Numpad\d$/.test(c) ? (+c[6] + 9) % 10 + 89 : /^F\d+$/.test(c) ? (+c.slice(1) <= 12 ? 57 + +c.slice(1) : 91 + +c.slice(1)) : 0);
  const keyOf = sc => ({ 40: 13, 41: 27, 42: 8, 43: 9, 44: 32, 76: 127 })[sc] ?? (SC[sc]?.length === 1 ? SC[sc].toLowerCase().charCodeAt(0) : (sc | 0x40000000) >>> 0);
  const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const png = (w, h, px) => {
    const rl = w * 4 + 1, raw = new Uint8Array(rl * h), nb = Math.max(1, Math.ceil(raw.length / 65535)), z = new Uint8Array(2 + raw.length + 5 * nb + 4); let o = 2, a = 1, b = 0;
    for (let y = 0; y < h; y++) raw.set(px.subarray(y * w * 4, (y + 1) * w * 4), y * rl + 1);
    z[0] = 0x78; z[1] = 1; for (let i = 0; i < nb; i++) { const s = raw.subarray(i * 65535, (i + 1) * 65535), n = s.length; z.set([i === nb - 1 ? 1 : 0, n & 255, n >> 8, ~n & 255, ~n >> 8 & 255], o); z.set(s, o + 5); o += 5 + n; }
    for (let i = 0; i < raw.length; i++) { a = (a + raw[i]) % 65521; b = (b + a) % 65521; } new DataView(z.buffer).setUint32(o, (b << 16 | a) >>> 0);
    const ch = (t, d) => { const c = new Uint8Array(12 + d.length), q = new DataView(c.buffer); q.setUint32(0, d.length); c.set(te.encode(t), 4); c.set(d, 8); let r = ~0; for (let i = 4; i < 8 + d.length; i++) r = crcT[(r ^ c[i]) & 255] ^ (r >>> 8); q.setUint32(8 + d.length, ~r >>> 0); return c; };
    const hd = new Uint8Array(13), q = new DataView(hd.buffer); q.setUint32(0, w); q.setUint32(4, h); hd.set([8, 6, 0, 0, 0], 8);
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd), ch('IDAT', z), ch('IEND', new Uint8Array(0))], out = new Uint8Array(parts.reduce((k, p) => k + p.length, 0)); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; } return out;
  };
  const view = (t, dim, mip = 0, nm = t.mips, lay = 0, nl = dim === '2d-array' || dim === 'cube-array' ? t.layers : dim === 'cube' ? 6 : 1) => { const k = `${dim} ${mip} ${nm} ${lay} ${nl}`; let v = t.views.get(k); if (!v) t.views.set(k, v = t.g.createView({ dimension: dim, baseMipLevel: mip, mipLevelCount: nm, baseArrayLayer: dim === '3d' ? 0 : lay, arrayLayerCount: dim === '3d' ? 1 : nl, aspect: t.f.startsWith('depth') ? 'depth-only' : 'all' })); return v; };
  const att = (t, mip, lay) => t.d3 ? view(t, '3d', mip, 1) : view(t, '2d', mip, 1, lay, 1);
  const chunk = () => ring.pop() || { g: dev.createBuffer({ size: RING, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }), cpu: new Uint8Array(RING), id: nid++, used: 0 };
  let swInflight = 0; const cmd = () => ({ id: nid++, enc: dev.createCommandEncoder(), ub: [], cur: null, off: 0, push: [[], [], []], st: [], downs: [], sw: 0 });
  const stage = (c, n) => { const b = dev.createBuffer({ size: al(Math.max(n, 4), 4), usage: GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST, mappedAtCreation: true }); c.st.push(b); return [b, new Uint8Array(b.getMappedRange())]; };
  const submit = (c, wf) => {
    if (!dev || !c) return Promise.resolve();
    if (c.drop && !wf && !c.downs.length && !c.st.length) { ring.push(...c.ub); if (--live <= 0) { live = 0; for (const b of dead.splice(0)) b.destroy(); } return null; }
    for (const k of c.ub) dev.queue.writeBuffer(k.g, 0, k.cpu, 0, al(k.used, 4));
    dev.queue.submit([c.enc.finish()]); ring.push(...c.ub); for (const b of c.st) b.destroy(); if (--live <= 0) { live = 0; for (const b of dead.splice(0)) b.destroy(); }
    if (!wf && !c.downs.length && !c.sw) return null;
    if (c.sw) swInflight++;
    for (const d of c.downs) d.p = d.buf.mapAsync(GPUMapMode.READ).then(() => { d.ok = 1; }, e => { d.ok = 2; err = String(e); });
    const p = Promise.all([dev.queue.onSubmittedWorkDone(), ...c.downs.map(d => d.p)]).catch(() => {}).finally(() => { if (c.sw) swInflight = Math.max(0, swInflight - 1); const i = waits.indexOf(p); if (i >= 0) waits.splice(i, 1); }); waits.push(p); return p;
  };
  const blob = (p, n) => {
    const b = u8().slice(N(p), N(p) + N(n)), q = new DataView(b.buffer), u16 = i => q.getUint16(i, true), u32 = i => q.getUint32(i, true);
    if (td.decode(b.subarray(0, 4)) !== 'GSHD' || u16(4) !== 2) return null;
    const s = { stage: b[6], n: [20, 22, 24, 26, 28, 30].map(u16), wgsl: td.decode(b.subarray(u32(56), u32(56) + u32(60))), usz: [], binds: [], dims: {} }, go = u32(56) + u32(60) + 1; let o = 68; s.gl = td.decode(b.subarray(go, go + 4)) === 'GLES' ? td.decode(b.subarray(go + 4, b.indexOf(0, go + 4) < 0 ? b.length : b.indexOf(0, go + 4))) : '';
    for (let k = 0; k < s.n[5]; k++, o += 4) s.usz.push(u32(o));
    o += 2 * b[7]; for (let k = u16(64); k > 0; k--, o += 4) s.binds.push({ group: b[o], binding: b[o + 1], kind: b[o + 2], info: b[o + 3] });
    for (const [, gr, bi, d] of s.wgsl.matchAll(/@group\((\d+)\)\s*@binding\((\d+)\)\s*var\s*\w+\s*:\s*texture_storage_(2d_array|2d|3d)/g)) s.dims[gr + ' ' + bi] = d.replace('_', '-');
    s.nofilt = new Set([...s.wgsl.matchAll(/@group\((\d+)\)\s*@binding\((\d+)\)\s*var\s+(\w+)\s*:\s*texture_(?:2d|2d_array|3d|cube|cube_array)<f32>/g)].filter(([, , , v]) => !new RegExp(`\\b${v}\\s*,\\s*(${[...s.wgsl.matchAll(/(\w+)\s*:\s*sampler\b/g)].map(x => x[1]).join('|') || '\\B\\b'})\\b`).test(s.wgsl)).map(([, gr, bi]) => gr + ' ' + bi));
    return s;
  };
  const role = (b, sh, comp) => {
    const x = b.binding >> 1, [nsmp, nstro, nstrw] = sh.n;
    if (b.kind === 1) return ['u', b.info];
    if (comp && b.group === 1) return b.kind >= 9 ? ['rwt', x] : ['rwb', x - nstrw];
    return b.kind >= 4 && b.kind <= 8 ? ['smp', x] : b.kind >= 9 ? ['stx', x - nsmp] : ['sbuf', x - nsmp - nstro];
  };
  const layout = shs => {
    const G = [], vis = [GPUShaderStage.VERTEX, GPUShaderStage.FRAGMENT, GPUShaderStage.COMPUTE], comp = shs[0].stage === 2;
    for (const sh of shs) for (const b of sh.binds) {
      const k = b.kind, e = { binding: b.binding, visibility: vis[sh.stage] }, [src, slot] = role(b, sh, comp);
      if (k <= 3) e.buffer = { type: ['uniform', 'read-only-storage', 'storage'][k - 1], hasDynamicOffset: k === 1 }; else if (k <= 6) e.texture = { sampleType: k === 4 && sh.nofilt?.has(b.group + ' ' + b.binding) ? 'unfilterable-float' : ['float', 'uint', 'depth'][k - 4], viewDimension: CM && DIM[b.info] === 'cube-array' ? 'cube' : DIM[b.info] }; else if (k <= 8) e.sampler = { type: k === 7 ? 'filtering' : 'comparison' }; else e.storageTexture = { access: ['write-only', 'read-only', 'read-write'][k - 9], format: SFMT[b.info], viewDimension: sh.dims[b.group + ' ' + b.binding] || '2d' };
      (G[b.group] ||= { ents: [], es: [] }).ents.push({ ...b, st: sh.stage, src, slot, size: k === 1 ? sh.usz[b.info] : 0, dim: e.texture?.viewDimension || e.storageTexture?.viewDimension }); G[b.group].es.push(e);
    }
    const n = G.length, gs = []; for (let i = 0; i < n; i++) { const x = G[i] || { ents: [], es: [] }; x.ents.sort((a, b) => a.binding - b.binding); x.es.sort((a, b) => a.binding - b.binding); x.lay = dev.createBindGroupLayout({ entries: x.es }); x.id = nid++; gs.push(x); }
    return { gs, pl: dev.createPipelineLayout({ bindGroupLayouts: gs.map(x => x.lay) }) };
  };
  const bind = pa => {
    const pl = pa.pipe; if (!pl) return false;
    for (let i = 0; i < pl.gs.length; i++) {
      const G = pl.gs[i]; let h1 = Math.imul(G.id, 0x9e3779b1), h2 = Math.imul(G.id ^ G.ents.length, 0x85ebca6b), ok = true, nd = 0;
      const mix = v => { h1 = Math.imul(h1 ^ v, 0x9e3779b1); h2 = Math.imul(h2 ^ (v + 0x517cc1b7), 0x85ebca6b); };
      for (const b of G.ents) {
        const S = pa.st[b.st], c = pa.c;
        if (b.src === 'u') { const u = c.push[b.st][b.slot]; if (!u) { ok = false; break; } pa.dyn[nd++] = u.off; mix(u.k.id); }
        else if (b.src === 'smp') { const s = S.smp[b.slot]; if (!s) { ok = false; break; } mix(b.kind <= 6 ? s.t.id : s.s.id); }
        else if (b.src === 'stx' || b.src === 'rwt') { const t = S[b.src][b.slot]; if (!t) { ok = false; break; } mix(t.id); }
        else { const s = S[b.src][b.slot]; if (!s) { ok = false; break; } s.cid = c.id; mix(s.id); }
      }
      if (!ok) return !!fail('a draw or dispatch reads a resource that is not bound', 0);
      const key = (h1 & 0x1fffff) * 4294967296 + (h2 >>> 0);
      let bg = bgc.get(key);
      if (!bg) {
        const ents = [];
        for (const b of G.ents) {
          const S = pa.st[b.st], c = pa.c; let r;
          if (b.src === 'u') r = { buffer: c.push[b.st][b.slot].k.g, offset: 0, size: b.size };
          else if (b.src === 'smp') { const s = S.smp[b.slot]; r = b.kind <= 6 ? view(s.t, b.dim) : s.s.g; }
          else if (b.src === 'stx' || b.src === 'rwt') { const t = S[b.src][b.slot]; r = t.v ? t.v(b.dim) : view(t, b.dim, 0, 1); }
          else r = { buffer: S[b.src][b.slot].g };
          ents.push({ binding: b.binding, resource: r });
        }
        bgc.set(key, bg = dev.createBindGroup({ layout: G.lay, entries: ents }));
      }
      if (pa.bk[i] !== key || nd) { pa.e.setBindGroup(i, bg, pa.dyn, 0, nd); pa.bk[i] = key; }
    }
    return true;
  };
  const tex = (u, f, ty, w, h, l, m, s) => {
    const [fmt, bs] = F[f] || [], ms = MS(s), us = (u & 1 ? GPUTextureUsage.TEXTURE_BINDING : 0) | (u & 6 ? GPUTextureUsage.RENDER_ATTACHMENT : 0) | (u & 120 ? GPUTextureUsage.STORAGE_BINDING : 0) | (ms > 1 ? 0 : GPUTextureUsage.COPY_SRC | GPUTextureUsage.COPY_DST);
    if (!fmt) return fail(`texture format ${f} has no WebGPU match`);
    return nh({ g: dev.createTexture({ size: [w, h, ty === 3 ? 6 : l], dimension: ty === 2 ? '3d' : '2d', format: fmt, mipLevelCount: m, sampleCount: ms, usage: us, ...(CM ? { textureBindingViewDimension: ty === 2 ? '3d' : ty === 3 || ty === 4 && l === 6 ? 'cube' : ty === 1 || ty === 4 || l > 1 ? '2d-array' : '2d' } : {}) }), bd: CM ? (ty === 2 ? '3d' : ty === 3 || ty === 4 && l === 6 ? 'cube' : ty === 1 || ty === 4 || l > 1 ? '2d-array' : '2d') : '', f: fmt, bs, w, h, layers: ty === 2 ? 1 : ty === 3 ? 6 : l, depth: ty === 2 ? l : 1, mips: m, d3: ty === 2, views: new Map(), id: nid++ });
  };
  const blitter = (f, sd = '2d') => bp[f + sd] || (bp[f + sd] = (() => { const bgl = bp['L' + sd] || (bp['L' + sd] = dev.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float', viewDimension: sd } }, { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }, { binding: 2, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: 32 } }] })), m = dev.createShaderModule({ code: `struct V { @builtin(position) p: vec4f, @location(0) uv: vec2f }\n@group(0) @binding(0) var t: ${sd === 'cube' ? 'texture_cube<f32>' : sd === '2d-array' ? 'texture_2d_array<f32>' : 'texture_2d<f32>'};\n@group(0) @binding(1) var s: sampler;\n@group(0) @binding(2) var<uniform> r: array<vec4f, 2>;\n@vertex fn vs(@builtin(vertex_index) i: u32) -> V { let q = vec2f(f32(i & 1u) * 2.0, f32(i >> 1u) * 2.0); return V(vec4f(q.x * 2.0 - 1.0, 1.0 - q.y * 2.0, 0.0, 1.0), mix(r[0].xy, r[0].zw, q)); }\n@fragment fn fs(v: V) -> @location(0) vec4f { ${sd === 'cube' ? 'let c = v.uv * 2.0 - 1.0; let k = i32(r[1].x); var d = vec3f(1.0, -c.y, -c.x); if (k == 1) { d = vec3f(-1.0, -c.y, c.x); } else if (k == 2) { d = vec3f(c.x, 1.0, c.y); } else if (k == 3) { d = vec3f(c.x, -1.0, -c.y); } else if (k == 4) { d = vec3f(c.x, -c.y, 1.0); } else if (k == 5) { d = vec3f(-c.x, -c.y, -1.0); } return textureSampleLevel(t, s, d, 0.0);' : sd === '2d-array' ? 'return textureSampleLevel(t, s, v.uv, i32(r[1].x), 0.0);' : 'return textureSampleLevel(t, s, v.uv, 0.0);'} }` }); return { p: dev.createRenderPipeline({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), vertex: { module: m, entryPoint: 'vs' }, fragment: { module: m, entryPoint: 'fs', targets: [{ format: f }] }, primitive: { topology: 'triangle-list' } }), bgl }; })());
  const blit = (c, s, smip, slay, sx, sy, sw, sh, d, dmip, dlay, dx, dy, dw, dh, lin, flip, load, clr) => {
    const sd = CM && s.bd && s.bd !== '2d' && s.bd !== '3d' ? s.bd : '2d', { p, bgl } = blitter(d.f, sd), mw = Math.max(1, s.w >> smip), mh = Math.max(1, s.h >> smip), r = [sx / mw, sy / mh, (sx + sw) / mw, (sy + sh) / mh, slay, 0, 0, 0];
    if (flip & 1) [r[0], r[2]] = [r[2], r[0]]; if (flip & 2) [r[1], r[3]] = [r[3], r[1]];
    if (!c.cur || c.off + 32 > RING) { c.cur = chunk(); c.cur.used = 0; c.ub.push(c.cur); c.off = 0; }
    const uo = c.off; new Float32Array(c.cur.cpu.buffer, uo, 8).set(r); c.cur.used = uo + 32; c.off = al(uo + 32, 256);
    const smp = sm[lin] || (sm[lin] = dev.createSampler({ minFilter: lin ? 'linear' : 'nearest', magFilter: lin ? 'linear' : 'nearest' })), dw0 = Math.max(1, d.w >> dmip), dh0 = Math.max(1, d.h >> dmip), key = `bl ${sd} ${s.id} ${smip} ${slay} ${lin ? 1 : 0} ${c.cur.id}`;
    let bg = bgc.get(key); if (!bg) bgc.set(key, bg = dev.createBindGroup({ layout: bgl, entries: [{ binding: 0, resource: sd === '2d' ? view(s, '2d', smip, 1, slay, 1) : view(s, sd, smip, 1, 0, sd === 'cube' ? 6 : s.layers) }, { binding: 1, resource: smp }, { binding: 2, resource: { buffer: c.cur.g, offset: 0, size: 32 } }] }));
    const e = c.enc.beginRenderPass({ colorAttachments: [{ view: att(d, dmip, dlay), loadOp: load === 1 || load === 2 && !dx && !dy && dw === dw0 && dh === dh0 ? 'clear' : 'load', clearValue: clr, storeOp: 'store' }] });
    e.setPipeline(p); e.setBindGroup(0, bg, [uo]); e.setViewport(dx, dy, dw, dh, 0, 1); e.draw(3); e.end();
  };
  const win = h => g(h)?.cv ? g(h) : null;
  const ev = (t, wid = 1) => { const b = new Uint8Array(128), q = new DataView(b.buffer); q.setUint32(0, t, true); q.setBigUint64(8, BigInt(Math.round(performance.now() * 1e6)), true); q.setUint32(16, wid, true); evq.push(b); return q; };
  const fit = W => {
    const cv = W.cv, d = W.f & 8192 ? Math.min(devicePixelRatio || 1, +cv.dataset?.dprmax || 1e9) : 1, cw = cv.clientWidth || W.w, ch = cv.clientHeight || W.h, hs = cv.dataset?.size === "host", pw = hs ? cv.width : Math.max(1, Math.round(cw * d)), ph = hs ? cv.height : Math.max(1, Math.round(ch * d));
    if (cw !== W.w || ch !== W.h) { W.w = cw; W.h = ch; const q = ev(518); q.setInt32(20, cw, true); q.setInt32(24, ch, true); }
    if (pw !== cv.width || ph !== cv.height) { cv.width = pw; cv.height = ph; const q = ev(519); q.setInt32(20, pw, true); q.setInt32(24, ph, true); }
  };
  const listen = W => {
    const cv = W.cv, at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, mine = e => e.target === cv || e.target === document.body || e.target === document.documentElement;
    const L = [[cv, 'pointermove', e => { const [x, y] = at(e); gx = e.clientX; gy = e.clientY; if (e.pointerType === 'touch') { const q = ev(1794); finger(q, e, x, y); return; } const q = ev(1024); q.setUint32(24, e.buttons, true); q.setFloat32(28, x, true); q.setFloat32(32, y, true); q.setFloat32(36, e.movementX, true); q.setFloat32(40, e.movementY, true); }],
      [cv, 'pointerdown', e => { cv.focus?.(); const [x, y] = at(e); if (e.pointerType === 'touch') { finger(ev(1792), e, x, y); return; } gb |= 1 << e.button; const q = ev(1025); q.setUint8(24, [1, 2, 3, 4, 5][e.button] || 1); q.setUint8(25, 1); q.setUint8(26, e.detail || 1); q.setFloat32(28, x, true); q.setFloat32(32, y, true); }],
      [cv, 'pointerup', e => { const [x, y] = at(e); if (e.pointerType === 'touch') { finger(ev(1793), e, x, y); return; } gb &= ~(1 << e.button); const q = ev(1026); q.setUint8(24, [1, 2, 3, 4, 5][e.button] || 1); q.setUint8(26, e.detail || 1); q.setFloat32(28, x, true); q.setFloat32(32, y, true); }],
      [cv, 'pointercancel', e => { if (e.pointerType === 'touch') finger(ev(1795), e, ...at(e)); }],
      [cv, 'wheel', e => { e.preventDefault(); const k = e.deltaMode ? 1 : 0.01, [x, y] = at(e), q = ev(1027); q.setFloat32(24, -e.deltaX * k, true); q.setFloat32(28, -e.deltaY * k, true); q.setFloat32(36, x, true); q.setFloat32(40, y, true); }],
      [cv, 'pointerenter', () => { inside = true; ev(524); }], [cv, 'pointerleave', () => { inside = false; ev(525); }], [cv, 'contextmenu', e => e.preventDefault()],
      [window, 'focus', () => ev(526)], [window, 'blur', () => ev(527)], [document, 'paste', e => { clip = e.clipboardData?.getData('text') ?? clip; }],
      [window, 'keydown', e => { if (!mine(e)) return; const sc = scOf(e.code); if (sc) { e.preventDefault(); key(768, sc, e); } if (textOn && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { const p = page() + 8192 + (tring++ & 31) * 256, b = te.encode(e.key).subarray(0, 255); u8().set(b, p); u8()[p + b.length] = 0; ev(771).setBigUint64(24, BigInt(p), true); } }],
      [window, 'keyup', e => { if (!mine(e)) return; const sc = scOf(e.code); if (sc) { e.preventDefault(); key(769, sc, e); } }]];
    if (R.input !== false) for (const [t, k, f] of L) t.addEventListener(k, f, { passive: k !== 'wheel' && k !== 'keydown' && k !== 'keyup' && k !== 'contextmenu' });
    W.off = () => { for (const [t, k, f] of L) t.removeEventListener(k, f); };
  };
  const key = (t, sc, e) => { const q = ev(t); q.setUint32(24, sc, true); q.setUint32(28, keyOf(sc), true); q.setUint16(32, (e.shiftKey ? 1 : 0) | (e.ctrlKey ? 0x40 : 0) | (e.altKey ? 0x100 : 0) | (e.metaKey ? 0x400 : 0), true); q.setUint8(36, t === 768 ? 1 : 0); q.setUint8(37, e.repeat ? 1 : 0); };
  const finger = (q, e, x, y) => { const W = focusW; q.setBigUint64(16, 1n, true); q.setBigUint64(24, BigInt(e.pointerId), true); q.setFloat32(32, x / (W?.w || 1), true); q.setFloat32(36, y / (W?.h || 1), true); q.setFloat32(48, e.pressure, true); q.setUint32(52, 1, true); };
  const nextFrame = () => new Promise(r => requestAnimationFrame(r));
  const env = {
    SDL_InitSubSystem: () => 1, SDL_QuitSubSystem: () => {}, SDL_SetHint: (n, v) => { R.hint?.(cs(n), cs(v)); return 1; }, SDL_GetHint: n => { const v = R.gethint?.(cs(n)); return v == null ? 0n : cstr(7168, String(v)); }, SDL_ResetHint: () => 1, SDL_GetError: () => cstr(0, err), SDL_free: () => {},
    SDL_CreateGPUDevice: () => dev ? nh({ dev }) : fail('no WebGPU device: ' + (err || (navigator.gpu ? 'no adapter' : 'this browser has no WebGPU'))),
    SDL_GetGPUShaderFormats: () => 64, SDL_GetGPUDeviceDriver: () => cstr(1024, 'webgpu'), SDL_DestroyGPUDevice: h => del(h),
    SDL_GPUTextureSupportsFormat: (d, f, t, u) => F[f] && (!F[f][0].startsWith('bc') || u === 1 && dev.features.has('texture-compression-bc')) && (!(u & 120) || /^(rgba8(unorm|snorm|uint|sint)|(rgba16|rgba32|r32|rg32)(float|uint|sint))$/.test(F[f][0])) && (!(u & 4) || F[f][0].startsWith('depth')) ? 1 : 0,
    SDL_GPUTextureFormatTexelBlockSize: f => F[f]?.[1] || 0,
    SDL_CreateGPUTexture: (d, p) => tex(r32(p, 8), s32(p, 4), s32(p, 0), r32(p, 12), r32(p, 16), r32(p, 20), r32(p, 24), s32(p, 28)),
    SDL_ReleaseGPUTexture: (d, h) => { const t = g(h); if (t && !t.sw) { dead.push(t.g); del(h); } },
    SDL_CreateGPUSampler: (d, p) => { const fl = ['nearest', 'linear'], A = ['repeat', 'mirror-repeat', 'clamp-to-edge'], mi = s32(p, 0), ma = s32(p, 4), mm = s32(p, 8), an = u8()[N(p) + 44] && mi && ma && mm ? Math.min(16, Math.max(1, Math.floor(rf(p, 28)))) : 1; return nh({ g: dev.createSampler({ minFilter: fl[mi], magFilter: fl[ma], mipmapFilter: fl[mm], addressModeU: A[s32(p, 12)], addressModeV: A[s32(p, 16)], addressModeW: A[s32(p, 20)], lodMinClamp: rf(p, 36), lodMaxClamp: rf(p, 40), compare: u8()[N(p) + 45] ? CMP[s32(p, 32)] : undefined, maxAnisotropy: an }), id: nid++ }); },
    SDL_ReleaseGPUSampler: (d, h) => del(h),
    SDL_CreateGPUBuffer: (d, p) => { const u = r32(p, 0), sz = r32(p, 4), B = GPUBufferUsage; return nh({ g: dev.createBuffer({ size: al(sz, 4), usage: (u & 1 ? B.VERTEX : 0) | (u & 2 ? B.INDEX : 0) | (u & 4 ? B.INDIRECT : 0) | (u & 56 ? B.STORAGE : 0) | B.COPY_SRC | B.COPY_DST }), u, sz, ph: null, ld: -1, lt: -1, id: nid++ }); },
    SDL_ReleaseGPUBuffer: (d, h) => { const t = g(h); if (t) dead.push(t.g); del(h); },
    SDL_CreateGPUTransferBuffer: (d, p) => { const n = r32(p, 4), a = R.mmap(n); return a < 0 ? fail('out of memory for a transfer buffer') : nh({ up: r32(p, 0) === 0, n, ptr: a, downs: [] }); },
    SDL_ReleaseGPUTransferBuffer: (d, h) => { const t = g(h); if (!t) return; R.munmap(t.ptr, t.n); for (const x of t.downs) x.buf.destroy(); O.delete(N(h)); },
    SDL_MapGPUTransferBuffer: (d, h) => { const t = g(h); if (!t) return 0n; t.downs = t.downs.filter(x => { if (x.ok !== 1) return true; const m = new Uint8Array(x.buf.getMappedRange()), o = u8(); for (let r = 0; r < x.rows; r++) o.set(m.subarray(r * x.ar, r * x.ar + x.row), t.ptr + x.off + r * x.prow); x.buf.unmap(); x.buf.destroy(); return false; }); return BigInt(t.ptr); },
    SDL_UnmapGPUTransferBuffer: () => {},
    SDL_AcquireGPUCommandBuffer: () => { if (!dev) return fail('gfx: no device'); live++; return nh(cmd()); },
    SDL_SubmitGPUCommandBuffer: c => { const C = g(c); O.delete(N(c)); submit(C, false); return 1; },
    SDL_SubmitGPUCommandBufferAndAcquireFence: c => { const C = g(c); O.delete(N(c)); if (C && !C.downs.length) { submit(C, false); return nh({ done: true }); } const f = { done: false }; f.p = submit(C, true).then(() => { f.done = true; }); return nh(f); },
    SDL_CancelGPUCommandBuffer: c => { const C = g(c); if (C) { for (const b of C.st) b.destroy(); ring.push(...C.ub); live = Math.max(0, live - 1); } O.delete(N(c)); return 1; },
    SDL_WaitForGPUFences: (d, all, p, n) => { if (!dev) return 1; const fs = []; for (let i = 0; i < n; i++) { const f = g(r64(p, 8 * i)); if (f && !f.done) fs.push(f.p); } return fs.length && R.canWait() ? (all ? Promise.all(fs) : Promise.race(fs)).then(() => 1) : 1; },
    SDL_ReleaseGPUFence: (d, f) => { O.delete(N(f)); }, SDL_WaitForGPUIdle: () => R.canWait() && dev ? Promise.all([dev.queue.onSubmittedWorkDone(), ...waits]).then(() => 1) : 1,
    SDL_BeginGPUCopyPass: c => nh({ c: g(c) }), SDL_EndGPUCopyPass: p => { O.delete(N(p)); },
    SDL_UploadToGPUBuffer: (cp, s, d) => { const c = g(cp).c, t = g(r64(s, 0)), b = g(r64(d, 0)), tr = trimUp(b, t.ptr + r32(s, 8), r32(d, 8), r32(d, 12)); if (!tr) return; const [src, dst, n] = tr; if (b.cid !== c.id && !(dst & 3) && !(n & 3)) { dev.queue.writeBuffer(b.g, dst, u8(), src, n); return; } const [sb, m] = stage(c, n); m.set(u8().subarray(src, src + n)); sb.unmap(); c.enc.copyBufferToBuffer(sb, 0, b.g, dst, al(n, 4)); },
    SDL_DownloadFromGPUBuffer: (cp, s, d) => { const c = g(cp).c, b = g(r64(s, 0)), t = g(r64(d, 0)), n = r32(s, 12), rb = dev.createBuffer({ size: al(n, 4), usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); b.cid = c.id; c.enc.copyBufferToBuffer(b.g, r32(s, 8), rb, 0, al(n, 4)); const x = { buf: rb, off: r32(d, 8), row: n, ar: 0, rows: 1, prow: 0 }; t.downs.push(x); c.downs.push(x); },
    SDL_UploadToGPUTexture: (cp, s, d) => { const c = g(cp).c, t = g(r64(s, 0)), x = g(r64(d, 0)), k = x.f.startsWith('bc') ? 4 : 1, w = Math.ceil(r32(d, 28) / k), h = Math.ceil(r32(d, 32) / k), dp = r32(d, 36), row = w * x.bs, ar = al(row, 256), prow = (k > 1 ? w : r32(s, 12) || w) * x.bs, rows = h * dp, src = t.ptr + r32(s, 8), [sb, m] = stage(c, ar * rows), o = u8(); for (let r = 0; r < rows; r++) m.set(o.subarray(src + r * prow, src + r * prow + row), r * ar); sb.unmap(); c.enc.copyBufferToTexture({ buffer: sb, bytesPerRow: ar, rowsPerImage: h }, { texture: x.g, mipLevel: r32(d, 8), origin: [r32(d, 16), r32(d, 20), x.d3 ? r32(d, 24) : r32(d, 12)] }, [w * k, h * k, dp]); },
    SDL_DownloadFromGPUTexture: (cp, s, d) => { const c = g(cp).c, x = g(r64(s, 0)), t = g(r64(d, 0)), w = r32(s, 28), h = r32(s, 32), dp = r32(s, 36), row = w * x.bs, ar = al(row, 256), rb = dev.createBuffer({ size: ar * h * dp, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); c.enc.copyTextureToBuffer({ texture: x.g, mipLevel: r32(s, 8), origin: [r32(s, 16), r32(s, 20), x.d3 ? r32(s, 24) : r32(s, 12)] }, { buffer: rb, bytesPerRow: ar, rowsPerImage: h }, [w, h, dp]); const q = { buf: rb, off: r32(d, 8), row, ar, rows: h * dp, prow: (r32(d, 12) || w) * x.bs }; t.downs.push(q); c.downs.push(q); },
    SDL_CreateGPUShader: (d, p) => { if (r32(p, 24) !== 64) return fail('gfx on the web takes WGSL shaders (format 64)'); const s = blob(r64(p, 8), r64(p, 0)); if (!s) return fail('not a version 2 shader blob'); if (!s.wgsl) return fail('this shader has no WGSL (hc --wgsl on it names the reason)'); s.mod = dev.createShaderModule({ code: cw(s.wgsl) }); return nh(s); },
    SDL_ReleaseGPUShader: (d, h) => { O.delete(N(h)); },
    SDL_CreateGPUGraphicsPipeline: (d, p) => {
      const vs = g(r64(p, 0)), fs = g(r64(p, 8)), bufs = [], tg = [], L = layout([vs, fs]), m = u8(), q = N(p);
      for (let i = 0; i < r32(p, 24); i++) { const b = r64(p, 16) + 16 * i; bufs[r32(b, 0)] = { arrayStride: r32(b, 4), stepMode: s32(b, 8) ? 'instance' : 'vertex', attributes: [] }; }
      for (let i = 0; i < r32(p, 40); i++) { const a = r64(p, 32) + 16 * i; bufs[r32(a, 4)]?.attributes.push({ shaderLocation: r32(a, 0), format: VF[s32(a, 8)], offset: r32(a, 12) }); }
      for (let i = 0; i < r32(p, 144); i++) { const c = r64(p, 136) + 36 * i, eb = m[c + 29]; tg.push({ format: F[s32(c, 0)][0], writeMask: m[c + 30] ? m[c + 28] : 15, blend: eb ? { color: { srcFactor: BF[s32(c, 4)], dstFactor: BF[s32(c, 8)], operation: BO[s32(c, 12)] }, alpha: { srcFactor: BF[s32(c, 16)], dstFactor: BF[s32(c, 20)], operation: BO[s32(c, 24)] } } : undefined }); }
      for (let i = 0; i < bufs.length; i++) bufs[i] ||= null;
      const prim = s32(p, 48), ds = m[q + 152] ? { format: F[s32(p, 148)][0], depthWriteEnabled: !!m[q + 131], depthCompare: m[q + 130] ? CMP[s32(p, 92)] : 'always', depthBias: m[q + 76] ? Math.round(rf(p, 64)) : 0, depthBiasSlopeScale: m[q + 76] ? rf(p, 72) : 0, depthBiasClamp: m[q + 76] ? rf(p, 68) : 0 } : undefined;
      return nh({ g: dev.createRenderPipeline({ layout: L.pl, vertex: { module: vs.mod, entryPoint: 'main', buffers: bufs }, fragment: { module: fs.mod, entryPoint: 'main', targets: tg }, primitive: { topology: TOPO[prim], cullMode: ['none', 'front', 'back'][s32(p, 56)], frontFace: s32(p, 60) ? 'cw' : 'ccw', stripIndexFormat: prim === 1 || prim === 3 ? 'uint32' : undefined }, depthStencil: ds, multisample: { count: MS(s32(p, 80)), alphaToCoverageEnabled: !!m[q + 89] && MS(s32(p, 80)) > 1 } }), gs: L.gs });
    },
    SDL_ReleaseGPUGraphicsPipeline: (d, h) => del(h),
    SDL_CreateGPUComputePipeline: (d, p) => { if (r32(p, 24) !== 64) return fail('gfx on the web takes WGSL shaders (format 64)'); const s = blob(r64(p, 8), r64(p, 0)); if (!s || !s.wgsl) return fail('a compute shader with no WGSL'); const L = layout([s]); return nh({ g: dev.createComputePipeline({ layout: L.pl, compute: { module: dev.createShaderModule({ code: cw(s.wgsl) }), entryPoint: 'main' } }), gs: L.gs }); },
    SDL_ReleaseGPUComputePipeline: (d, h) => del(h),
    SDL_BeginGPURenderPass: (c, ct, n, dt) => {
      const C = g(c), ca = [], rs = []; let w = 0, h = 0, ds;
      for (let i = 0; i < n; i++) { const p = N(ct) + 64 * i, t = g(r64(p, 0)), mip = r32(p, 8), lay = r32(p, 12), ld = s32(p, 32), so = s32(p, 36), rt = r64(p, 40); w = Math.max(1, t.w >> mip); h = Math.max(1, t.h >> mip); const sr = rt && t.g.sampleCount === 1; if (sr) rs.push([t, mip, lay, g(rt), r32(p, 48), r32(p, 52)]); ca.push({ view: att(t, mip, lay), depthSlice: t.d3 ? lay : undefined, loadOp: ld === 0 ? 'load' : 'clear', clearValue: [rf(p, 16), rf(p, 20), rf(p, 24), rf(p, 28)], storeOp: !sr && (so === 1 || so === 2) ? 'discard' : 'store', resolveTarget: rt && !sr ? att(g(rt), r32(p, 48), r32(p, 52)) : undefined }); }
      if (dt) { const p = N(dt), t = g(r64(p, 0)), m = u8(), mip = m[p + 30]; w = Math.max(1, t.w >> mip); h = Math.max(1, t.h >> mip); ds = { view: att(t, mip, m[p + 31]), depthClearValue: rf(p, 8), depthLoadOp: s32(p, 12) === 0 ? 'load' : 'clear', depthStoreOp: s32(p, 16) === 1 ? 'discard' : 'store', ...(t.f.includes('stencil') ? { stencilLoadOp: s32(p, 20) === 0 ? 'load' : 'clear', stencilStoreOp: s32(p, 24) === 1 ? 'discard' : 'store', stencilClearValue: m[p + 29] } : {}) }; }
      return nh({ c: C, e: C.enc.beginRenderPass({ colorAttachments: ca, depthStencilAttachment: ds }), rs, w, h, bk: [], dyn: new Uint32Array(16), st: [0, 1, 2].map(() => ({ smp: [], stx: [], sbuf: [], rwt: [], rwb: [] })) });
    },
    SDL_EndGPURenderPass: p => { const P = g(p); P?.e.end(); for (const [a, am, al, b, bm, bl] of P?.rs || []) P.c.enc.copyTextureToTexture({ texture: a.g, mipLevel: am, origin: [0, 0, al] }, { texture: b.g, mipLevel: bm, origin: [0, 0, bl] }, [Math.max(1, a.w >> am), Math.max(1, a.h >> am), 1]); O.delete(N(p)); },
    SDL_BeginGPUComputePass: (c, tp, nt, bp, nb) => { const C = g(c), S = { smp: [], stx: [], sbuf: [], rwt: [], rwb: [] }; for (let i = 0; i < nt; i++) { const q = N(tp) + 24 * i, t = g(r64(q, 0)), mip = r32(q, 8), lay = r32(q, 12); S.rwt[i] = { id: ((t.id * 37 + mip) * 2053 + lay) | 0, v: dim => view(t, dim, mip, 1, dim === '2d' ? lay : 0) }; } for (let i = 0; i < nb; i++) { const b0 = g(r64(bp, 16 * i)); if (b0) b0.cid = C.id; S.rwb[i] = b0; } return nh({ c: C, e: C.enc.beginComputePass(), bk: [], dyn: new Uint32Array(16), st: [S, S, S] }); },
    SDL_EndGPUComputePass: p => { g(p)?.e.end(); O.delete(N(p)); },
    SDL_BindGPUGraphicsPipeline: (p, h) => { const pa = g(p); pa.pipe = g(h); pa.e.setPipeline(pa.pipe.g); pa.bk = []; },
    SDL_BindGPUComputePipeline: (p, h) => { const pa = g(p); pa.pipe = g(h); pa.e.setPipeline(pa.pipe.g); pa.bk = []; },
    SDL_SetGPUViewport: (p, v) => { const pa = g(p); pa.e.setViewport(rf(v, 0), rf(v, 4), rf(v, 8), rf(v, 12), rf(v, 16), rf(v, 20)); },
    SDL_SetGPUScissor: (p, r) => { const pa = g(p), x = Math.min(Math.max(s32(r, 0), 0), pa.w), y = Math.min(Math.max(s32(r, 4), 0), pa.h); pa.e.setScissorRect(x, y, Math.max(0, Math.min(s32(r, 8) + Math.min(s32(r, 0), 0), pa.w - x)), Math.max(0, Math.min(s32(r, 12) + Math.min(s32(r, 4), 0), pa.h - y))); },
    SDL_BindGPUVertexBuffers: (p, s, b, n) => { const pa = g(p); for (let i = 0; i < n; i++) { const B = g(r64(b, 16 * i)); B.cid = pa.c.id; pa.e.setVertexBuffer(s + i, B.g, r32(b, 16 * i + 8)); } },
    SDL_BindGPUIndexBuffer: (p, b, sz) => { const pa = g(p), B = g(r64(b, 0)); B.cid = pa.c.id; pa.e.setIndexBuffer(B.g, sz ? 'uint32' : 'uint16', r32(b, 8)); },
    SDL_BindGPUVertexSamplers: (p, s, b, n) => bset(p, 0, 'smp', s, b, n), SDL_BindGPUFragmentSamplers: (p, s, b, n) => bset(p, 1, 'smp', s, b, n), SDL_BindGPUComputeSamplers: (p, s, b, n) => bset(p, 2, 'smp', s, b, n),
    SDL_BindGPUVertexStorageTextures: (p, s, b, n) => bset(p, 0, 'stx', s, b, n), SDL_BindGPUFragmentStorageTextures: (p, s, b, n) => bset(p, 1, 'stx', s, b, n), SDL_BindGPUComputeStorageTextures: (p, s, b, n) => bset(p, 2, 'stx', s, b, n),
    SDL_BindGPUVertexStorageBuffers: (p, s, b, n) => bset(p, 0, 'sbuf', s, b, n), SDL_BindGPUFragmentStorageBuffers: (p, s, b, n) => bset(p, 1, 'sbuf', s, b, n), SDL_BindGPUComputeStorageBuffers: (p, s, b, n) => bset(p, 2, 'sbuf', s, b, n),
    SDL_DrawGPUPrimitives: (p, nv, ni, fv, fi) => { const pa = g(p); if (bind(pa)) pa.e.draw(nv, ni, fv, fi); },
    SDL_DrawGPUIndexedPrimitives: (p, nx, ni, fx, vo, fi) => { const pa = g(p); if (bind(pa)) pa.e.drawIndexed(nx, ni, fx, vo, fi); },
    SDL_DrawGPUIndexedPrimitivesIndirect: (p, b, o, n) => { const pa = g(p), t = g(b); if (t && bind(pa)) { t.cid = pa.c.id; for (let i = 0; i < n; i++) pa.e.drawIndexedIndirect(t.g, o + i * 20); } },
    SDL_DispatchGPUCompute: (p, x, y, z) => { const pa = g(p); if (bind(pa)) pa.e.dispatchWorkgroups(x, y, z); },
    SDL_PushGPUVertexUniformData: (c, s, p, n) => upush(c, 0, s, p, n), SDL_PushGPUFragmentUniformData: (c, s, p, n) => upush(c, 1, s, p, n), SDL_PushGPUComputeUniformData: (c, s, p, n) => upush(c, 2, s, p, n),
    SDL_SubmitGPUTape: (p, ptr, words) => {
      const nw = N(words); if (!N(p)) return 1; const pa = O.get(N(p)); if (!pa || nw <= 0) return 1;
      const C = pa.c, T = u32(), TI = i32(), TF = f32(); let i = N(ptr) >>> 2; const end = i + nw;
      while (i < end) {
        const w0 = T[i], op = w0 & 255;
        switch (op) {
          case 1: case 2: pa.pipe = O.get(T[i + 1]); pa.e.setPipeline(pa.pipe.g); pa.bk = []; i += 2; break;
          case 3: { const B = O.get(T[i + 1]); B.cid = C.id; pa.e.setVertexBuffer((w0 >>> 8) & 255, B.g, T[i + 2]); i += 3; break; }
          case 4: { const B = O.get(T[i + 1]); B.cid = C.id; pa.e.setIndexBuffer(B.g, (w0 >>> 8) & 1 ? 'uint32' : 'uint16', T[i + 2]); i += 3; break; }
          case 5: pa.st[(w0 >>> 8) & 255].smp[(w0 >>> 16) & 255] = { t: O.get(T[i + 1]), s: O.get(T[i + 2]) }; i += 3; break;
          case 7: pa.st[(w0 >>> 8) & 255].stx[(w0 >>> 16) & 255] = O.get(T[i + 1]); i += 2; break;
          case 8: pa.st[(w0 >>> 8) & 255].sbuf[(w0 >>> 16) & 255] = O.get(T[i + 1]); i += 2; break;
          case 9: { const n = T[i + 1]; upush(C, (w0 >>> 8) & 255, (w0 >>> 16) & 255, (i + 2) << 2, n, 1); i += 2 + ((n + 3) >>> 2); break; }
          case 10: pa.e.setViewport(TF[i + 1], TF[i + 2], TF[i + 3], TF[i + 4], 0, 1); i += 5; break;
          case 11: { const rx = TI[i + 1], ry = TI[i + 2], rw = TI[i + 3], rh = TI[i + 4], x = Math.min(Math.max(rx, 0), pa.w), y = Math.min(Math.max(ry, 0), pa.h); pa.e.setScissorRect(x, y, Math.max(0, Math.min(rw + Math.min(rx, 0), pa.w - x)), Math.max(0, Math.min(rh + Math.min(ry, 0), pa.h - y))); i += 5; break; }
          case 12: if (bind(pa)) pa.e.draw(T[i + 1], T[i + 2], T[i + 3], T[i + 4]); i += 5; break;
          case 13: if (bind(pa)) pa.e.drawIndexed(T[i + 1], T[i + 2], T[i + 3], TI[i + 4], T[i + 5]); i += 6; break;
          case 14: { const B = O.get(T[i + 1]), o = T[i + 2], n = (w0 >>> 8) || 1; if (B && bind(pa)) { B.cid = C.id; for (let k = 0; k < n; k++) pa.e.drawIndexedIndirect(B.g, o + k * 20); } i += 3; break; }
          case 15: if (bind(pa)) pa.e.dispatchWorkgroups(T[i + 1], T[i + 2], T[i + 3]); i += 4; break;
          default: return 0;
        }
      }
      return 1;
    },
    SDL_BlitGPUTexture: (c, b) => { const s = g(r64(b, 0)), d = g(r64(b, 32)); blit(g(c), s, r32(b, 8), r32(b, 12), r32(b, 16), r32(b, 20), r32(b, 24), r32(b, 28), d, r32(b, 40), r32(b, 44), r32(b, 48), r32(b, 52), r32(b, 56), r32(b, 60), s32(b, 88) === 1, s32(b, 84), s32(b, 64), [rf(b, 68), rf(b, 72), rf(b, 76), rf(b, 80)]); },
    SDL_GenerateMipmapsForGPUTexture: (c, h) => { const t = g(h), C = g(c); if (!t || t.d3 || t.f.includes('int') || t.f.startsWith('depth')) return; for (let l = 0; l < t.layers; l++) for (let m = 1; m < t.mips; m++) { const w = Math.max(1, t.w >> m), hh = Math.max(1, t.h >> m); blit(C, t, m - 1, l, 0, 0, Math.max(1, t.w >> m - 1), Math.max(1, t.h >> m - 1), t, m, l, 0, 0, w, hh, true, 0, 2, [0, 0, 0, 0]); } },
    SDL_CreateWindow: (t, w, h, f) => { f = N(f); const own = !R.canvas(), cv = R.canvas() || document.body.appendChild(Object.assign(document.createElement('canvas'), { style: `width:${w}px;height:${h}px;display:block` })); cv.tabIndex = cv.tabIndex < 0 ? 0 : cv.tabIndex; if (f & 8) cv.hidden = true; if (cs(t)) document.title = cs(t); const W = { cv, f, w: 0, h: 0, own }; focusW = W; listen(W); fit(W); evq.length = 0; return nh(W); },
    SDL_DestroyWindow: h => { const W = win(h); if (!W) return; W.off(); if (W.own) W.cv.remove(); if (focusW === W) focusW = null; O.delete(N(h)); },
    SDL_ClaimWindowForGPUDevice: (d, h) => { const W = win(h); if (!W || !dev) return fail('no canvas or no device', 0); W.ctx = W.cv.getContext('webgpu'); W.fmt = navigator.gpu.getPreferredCanvasFormat(); W.ctx.configure({ device: dev, format: W.fmt, alphaMode: W.cv.dataset?.alpha === 'premultiplied' ? 'premultiplied' : 'opaque' }); W.tex = { sw: 1, views: new Map(), mips: 1, layers: 1, f: W.fmt, bs: 4, id: nid++ }; W.th = nh(W.tex); return 1; },
    SDL_ReleaseWindowFromGPUDevice: (d, h) => { win(h)?.ctx?.unconfigure(); },
    SDL_WindowSupportsGPUPresentMode: (d, w, m) => m === 0 ? 1 : 0, SDL_SetGPUSwapchainParameters: (d, w, c, m) => m === 0 && c === 0 ? 1 : 0,
    SDL_WaitAndAcquireGPUSwapchainTexture: (c, h, tp, wp, hp) => { const W = win(h), C = g(c), go = () => { if (!dev || !W?.ctx) return 0; fit(W); const T = W.tex; T.g = W.ctx.getCurrentTexture(); T.views.clear(); T.w = W.cv.width; T.h = W.cv.height; if (C) C.sw = 1; globalThis.heFrames = (globalThis.heFrames || 0) + 1; w64(tp, 0, W.th); w32(wp, 0, T.w); w32(hp, 0, T.h); return 1; }; if (!dev || !W?.ctx) return 0; if (!R.canWait()) return swInflight >= 2 ? (C && (C.drop = 1), w64(tp, 0, 0), 1) : go(); const w = !raf ? nextFrame() : swInflight >= 2 && waits.length ? Promise.race(waits) : null; return w ? w.then(() => swInflight >= 2 && waits.length ? Promise.race(waits).then(go) : go()) : go(); },
    SDL_GetWindowSize: (h, a, b) => { const W = win(h); if (!W) return 0; w32(a, 0, W.w); w32(b, 0, W.h); return 1; },
    SDL_GetWindowSizeInPixels: (h, a, b) => { const W = win(h); if (!W) return 0; const D = W.cv.dataset?.size === "host" ? W.cv.dataset : {}; w32(a, 0, +D.rw || W.cv.width); w32(b, 0, +D.rh || W.cv.height); return 1; },
    SDL_GetWindowSafeArea: (h, r) => { const W = win(h); if (!W) return 0; w32(r, 0, 0); w32(r, 4, 0); w32(r, 8, W.w); w32(r, 12, W.h); return 1; },
    SDL_GetWindowPosition: (h, a, b) => { const W = win(h); if (!W) return 0; const r = W.cv.getBoundingClientRect(); w32(a, 0, Math.round(r.left)); w32(b, 0, Math.round(r.top)); return 1; },
    SDL_GetWindowFlags: h => { const W = win(h); return W ? BigInt(W.f & 8192 | (document.fullscreenElement ? 1 : 0) | (W.cv.hidden ? 8 : 0) | (document.hasFocus() ? 512 : 0) | (inside ? 1024 : 0)) : 0n; },
    SDL_GetWindowID: h => win(h) ? 1 : 0, SDL_SetWindowTitle: (h, t) => { document.title = cs(t); return 1; },
    SDL_SetWindowFullscreen: (h, on) => { const W = win(h); if (!W) return 0; (on ? W.cv.requestFullscreen?.() : document.fullscreenElement && document.exitFullscreen())?.catch?.(() => {}); return 1; },
    SDL_GetMouseFocus: () => inside && focusW ? BigInt([...O].find(([, v]) => v === focusW)?.[0] || 0) : 0n, SDL_GetCurrentVideoDriver: () => cstr(2048, 'browser'), SDL_GetPlatform: () => cstr(4096, matchMedia('(pointer: coarse)').matches ? 'WebTouch' : 'Web'), SDL_GetPrefPath: (o, a) => cstr(5120, `/pref/${cs(o)}/${cs(a)}/`), SDL_OpenAudioDeviceStream: (d, sp, cb, ud) => { if (!N(sp) || s32(sp, 0) !== 0x8120 || !globalThis.AudioContext) return 0n; const ch = s32(sp, 4), fr = s32(sp, 8); let ac; try { ac = new AudioContext({ sampleRate: fr }); } catch { return 0n; } const A = { ac, ch, fr, end: 0 }; addEventListener('pointerdown', () => ac.resume(), { once: true }); addEventListener('keydown', () => ac.resume(), { once: true }); return nh(A); }, SDL_ResumeAudioStreamDevice: s => { g(s)?.ac.resume().catch(() => {}); return 1; }, SDL_PutAudioStreamData: (s, p, n) => { const A = g(s); n = N(n); if (!A || n <= 0) return 1; const f = new Float32Array(u8().buffer.slice(N(p), N(p) + n)), fr = f.length / A.ch, b = A.ac.createBuffer(A.ch, fr, A.fr); for (let c = 0; c < A.ch; c++) { const o = b.getChannelData(c); for (let i = 0; i < fr; i++) o[i] = f[i * A.ch + c]; } const src = A.ac.createBufferSource(); src.buffer = b; src.connect(A.ac.destination); const t = Math.max(A.end, A.ac.currentTime + 0.02); src.start(t); A.end = t + fr / A.fr; return 1; }, SDL_GetAudioStreamQueued: s => { const A = g(s); return A ? Math.max(0, Math.round((A.end - A.ac.currentTime) * A.fr) * A.ch * 4) : 0; }, SDL_DestroyAudioStream: s => { g(s)?.ac.close().catch(() => {}); del(s); },
    SDL_GetGlobalMouseState: (x, y) => { wf(x, 0, gx); wf(y, 0, gy); return (gb & 1 ? 1 : 0) | (gb & 4 ? 2 : 0) | (gb & 2 ? 4 : 0); },
    SDL_ShowCursor: () => { if (focusW) focusW.cv.style.cursor = ''; return 1; }, SDL_HideCursor: () => { if (focusW) focusW.cv.style.cursor = 'none'; return 1; },
    SDL_SetWindowRelativeMouseMode: (h, on) => { const W = win(h); if (!W) return 0; try { on ? W.cv.requestPointerLock()?.catch?.(() => {}) : document.pointerLockElement && document.exitPointerLock(); } catch {} return 1; },
    SDL_FlushEvent: t => { for (let i = evq.length - 1; i >= 0; i--) if (new DataView(evq[i].buffer).getUint32(0, true) === t) evq.splice(i, 1); },
    SDL_PollEvent: p => { if (focusW) fit(focusW); const b = evq.shift(); if (!b) return 0; u8().set(b, N(p)); return 1; },
    SDL_PushEvent: p => { evq.push(u8().slice(N(p), N(p) + 128)); return 1; }, SDL_RegisterEvents: n => { const k = uev; uev += n; return k; },
    SDL_OpenGamepad: () => 0n, SDL_GetTicksNS: () => BigInt(Math.round(performance.now() * 1e6)),
    SDL_StartTextInput: () => { textOn = true; return 1; }, SDL_StopTextInput: () => { textOn = false; return 1; },
    SDL_StepUTF8: (pp, np) => { const p = r64(pp, 0), m = u8(), b = m[p]; if (!b) return 0; const n = b < 0x80 ? 1 : b < 0xe0 ? 2 : b < 0xf0 ? 3 : 4, cp = td.decode(m.subarray(p, p + n)).codePointAt(0) || 0xfffd; w64(pp, 0, p + n); return cp; },
    SDL_GetScancodeFromName: p => { const s = cs(p).toLowerCase(), i = SC.findIndex(x => x && x.toLowerCase() === s); return i < 0 ? 0 : i; },
    SDL_GetScancodeName: sc => cstr(3072, SC[sc] || ''), SDL_GetKeyFromScancode: sc => keyOf(sc),
    SDL_GetClipboardText: () => cstr(16384, clip, 49152), SDL_SetClipboardText: t => { clip = cs(t); navigator.clipboard?.writeText(clip).catch(() => {}); return 1; },
    SDL_CreateSurfaceFrom: (w, h, f, px, pitch) => nh({ w, h, f, px: N(px), pitch }),
    SDL_SavePNG: (s, p) => { const S = g(s); if (!S || (S.f !== 376840196 && S.f !== 372645892)) return fail('SDL_SavePNG on the web: an RGBA8 or BGRA8 surface', 0); const px = new Uint8Array(S.w * S.h * 4), m = u8(); for (let y = 0; y < S.h; y++) px.set(m.subarray(S.px + y * S.pitch, S.px + y * S.pitch + S.w * 4), y * S.w * 4); if (S.f === 372645892) for (let i = 0; i < px.length; i += 4) [px[i], px[i + 2]] = [px[i + 2], px[i]]; files.set(cs(p), png(S.w, S.h, px)); R.saved?.(cs(p)); return 1; },
    SDL_LoadPNG: () => fail('SDL_LoadPNG: load images on the web with codec_png'), SDL_LoadBMP: () => fail('SDL_LoadBMP is not available on the web'), SDL_ConvertSurface: () => 0n, SDL_DestroySurface: s => { O.delete(N(s)); }
  };
  return {
    env,
    waiting: ['SDL_WaitForGPUFences', 'SDL_WaitForGPUIdle', 'SDL_WaitAndAcquireGPUSwapchainTexture', 'SDL_SubmitGPUCommandBuffer', 'SDL_UploadToGPUBuffer', 'SDL_UploadToGPUTexture'],
    init: async () => { try { const tryHe = async ms => { if (R.angel === false || typeof HeliumAngel === 'undefined' || typeof sdlhe === 'undefined') return false; const cl = await HeliumAngel.connect(globalThis.HELIUM_ANGEL_URL, ms).catch(() => null); if (!cl) return false; HE = sdlhe({ R, nh, g, O, dropH, N, r32, s32, rf, r64, w32, w64, u8, i32, u32, f32, fail, F, VF, win, fit, nextFrame, al, blob, cstr, env, trimUp, raf: () => raf, cl }); globalThis.heAngel = true; globalThis.heWebGL = false; return true; }; if ((R.angel === true || globalThis.HELIUM_ANGEL || /[?&]angel\b/.test(globalThis.location?.search || '')) && await tryHe(1700)) return; const hp = { powerPreference: 'high-performance' }; let ad = await navigator.gpu?.requestAdapter(hp), fb = !ad; if (fb) ad = await navigator.gpu?.requestAdapter({ ...hp, featureLevel: 'compatibility' }).catch(() => null); if (!ad) { if (await tryHe(177)) return; GL = R.webgl !== false && sdlgl({ R, nh, g, O, dropH, N, r32, s32, rf, r64, w32, w64, u8, i32, u32, f32, fail, F, VF, win, fit, nextFrame, al, blob, cstr, env, raf: () => raf }) || null; globalThis.heWebGL = !!GL; globalThis.heAngel = false; return; } globalThis.heAngel = false; CM = fb && !ad.features.has('core-features-and-limits'); globalThis.heCompat = CM; if (CM && !ad.features.has('float32-filterable')) { F[30] = ['r16float', 2]; F[31] = ['rg16float', 4]; F[32] = ['rgba16float', 8]; } const L = {}; for (const k in ad.limits) if (typeof ad.limits[k] === 'number') L[k] = ad.limits[k]; dev = await ad.requestDevice({ requiredFeatures: ['core-features-and-limits', 'texture-compression-bc', 'float32-filterable', 'float32-blendable', 'rg11b10ufloat-renderable', 'depth32float-stencil8'].filter(f => ad.features.has(f)), requiredLimits: L }); info = ad.info; dev.onuncapturederror = e => { nfail++; if (nfail <= 7) console.error('webgpu:', e.error.message); }; } catch (e) { err = String(e && e.message || e); } },
    raf: on => { raf = on; }, close: () => { for (const o of O.values()) { o?.off?.(); try { o?.ctx?.unconfigure?.(); } catch {} } const d0 = dev, w0 = waits.splice(0); dev = null; if (d0) Promise.allSettled([d0.queue.onSubmittedWorkDone(), ...w0]).then(() => { try { d0.destroy(); } catch {} }); GL?.close(); HE?.close(); }, stats: () => HE ? HE.stats() : GL ? GL.stats() : ({ errors: nfail, gpu: info ? `${info.vendor} ${info.architecture} ${info.description}`.trim() : '' }), idle: () => HE ? HE.idle() : dev ? Promise.all([dev.queue.onSubmittedWorkDone(), ...waits]) : Promise.resolve()
  };
  function hspan(W, w, e) { let h1 = 0x811c9dc5, h2 = 0x27d4eb2d; for (; w + 3 < e; w += 4) { h1 = Math.imul(h1 ^ W[w], 0x01000193); h2 = Math.imul(h2 ^ W[w + 1], 0x9e3779b1); h1 = Math.imul(h1 ^ W[w + 2], 0x01000193); h2 = Math.imul(h2 ^ W[w + 3], 0x9e3779b1); } for (; w < e; w++) { h1 = Math.imul(h1 ^ W[w], 0x01000193); h2 = Math.imul(h2 ^ W[w], 0x9e3779b1); } return [(h1 >>> 0) || 1, h2 >>> 0]; }
  function trimUp(b, src, dst, n) { if (!b || !n || b.u & 32 || src & 3 || dst & 3 || n & 3) return n ? [src, dst, n] : null; if (n < 8192) { if (b.ph) { const p0 = dst >>> 12, p1 = (dst + n - 1) >>> 12; for (let p = p0; p <= p1; p++) b.ph[p * 2] = 0; b.ld = b.lt = -1; } return [src, dst, n]; } const ph = b.ph || (b.ph = new Uint32Array(Math.ceil(b.sz / 4096) * 2)), a0 = Math.min(dst + n, (dst + 4095) & ~4095), a1 = Math.max(a0, (dst + n) & ~4095), W = u32(); let lo = -1, hi = 0; if (dst < a0) { ph[(dst >>> 12) * 2] = 0; const [h1, h2] = hspan(W, src >>> 2, (src + a0 - dst) >>> 2); if (b.ld !== dst || b.la !== a0 || b.lh1 !== h1 || b.lh2 !== h2) { b.ld = dst; b.la = a0; b.lh1 = h1; b.lh2 = h2; lo = dst; hi = a0; } } for (let off = a0; off < a1; off += 4096) { const [h1, h2] = hspan(W, (src + off - dst) >>> 2, (src + off - dst + 4096) >>> 2), pi = (off >>> 12) * 2; if (ph[pi] !== h1 || ph[pi + 1] !== h2) { ph[pi] = h1; ph[pi + 1] = h2; if (b.ld >= 0 && off === (b.ld & ~4095)) b.ld = -1; if (b.lt >= 0 && off === (b.lt & ~4095)) b.lt = -1; if (lo < 0) lo = off; hi = off + 4096; } } if (a1 < dst + n) { ph[(a1 >>> 12) * 2] = 0; const [h1, h2] = hspan(W, (src + a1 - dst) >>> 2, (src + n) >>> 2); if (b.lt !== a1 || b.le !== dst + n || b.th1 !== h1 || b.th2 !== h2) { b.lt = a1; b.le = dst + n; b.th1 = h1; b.th2 = h2; if (lo < 0) lo = a1; hi = dst + n; } } return lo < 0 ? null : [src + lo - dst, lo, hi - lo]; }
  function bset(p, st, k, s, b, n) { const S = g(p).st[st]; for (let i = 0; i < n; i++) S[k][s + i] = k === 'smp' ? { t: g(r64(b, 16 * i)), s: g(r64(b, 16 * i + 8)) } : g(r64(b, 8 * i)); }
  function upush(c, st, slot, p, n, raw) { const C = raw ? c : g(c); if (!C.cur || C.off + n > RING) { C.cur = chunk(); C.cur.used = 0; C.ub.push(C.cur); C.off = 0; } C.cur.cpu.set(u8().subarray(N(p), N(p) + n), C.off); C.push[st][slot] = { k: C.cur, off: C.off }; C.cur.used = C.off + n; C.off = al(C.off + n, 256); }
}
