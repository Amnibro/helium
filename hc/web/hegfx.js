function sdlhe(H) {
  const { R, nh, g, O, dropH, N, r32, s32, rf, r64, w32, w64, u8, i32, u32, f32, fail, F, win, fit, nextFrame, cstr, env, trimUp, cl } = H;
  let sb = new Uint8Array(1048576), sdv = new DataView(sb.buffer), sp = 8, tb = new Uint8Array(262144), tdv = new DataView(tb.buffer), tp = 0, nextDl = 1, nfail = 0, fgen = 1, closed = false, curPass = null, swPending = 0;
  const dls = new Map(), waits = [], tmp40 = new Uint8Array(40), tdv40 = new DataView(tmp40.buffer), tmp36 = new Uint8Array(36), tdv36 = new DataView(tmp36.buffer), OL = [0, 2, 2, 3, 3, 3, 0, 2, 2, 0, 5, 5, 5, 6, 3, 4];
  const need = n => { if (sp + n <= sb.length) return; const nb = new Uint8Array(Math.max(sb.length * 2, sp + n + 77777)); nb.set(sb.subarray(0, sp)); sb = nb; sdv = new DataView(sb.buffer); };
  const tneed = n => { if (tp + n <= tb.length) return; const nb = new Uint8Array(Math.max(tb.length * 2, tp + n + 65536)); nb.set(tb.subarray(0, tp)); tb = nb; tdv = new DataView(tb.buffer); };
  const wu8 = v => { need(1); sb[sp++] = v & 255; }, wu32 = v => { need(4); sdv.setUint32(sp, v >>> 0, true); sp += 4; }, wi32 = v => { need(4); sdv.setInt32(sp, v | 0, true); sp += 4; };
  const wbytes = b => { need(b.byteLength); sb.set(b, sp); sp += b.byteLength; }, twbytes = b => { tneed(b.byteLength); tb.set(b, tp); tp += b.byteLength; };
  const isBc = f => F[f]?.[0]?.startsWith('bc') || false;
  const tpPush = (pa, ...ws) => { if (!pa) return; tneed(ws.length << 2); for (let i = 0; i < ws.length; i++, tp += 4) tdv.setUint32(tp, ws[i] >>> 0, true); };
  const emitUni = C => { if (!C || C.ugen === fgen) return; C.ugen = fgen; for (let st = 0; st < 3; st++) for (let sl = 0; sl < 4; sl++) { const b = C.uni[st][sl]; if (b) { wu8(15); wu8(st); wu8(sl); wu32(b.byteLength); wbytes(b); } } };
  const pushUni = (c, st, sl, p0, n) => { if (curPass) { const uw = (n + 3) >>> 2, nb4 = uw << 2; tneed(8 + nb4); tdv.setUint32(tp, (9 | (st << 8) | (sl << 16)) >>> 0, true); tdv.setUint32(tp + 4, n >>> 0, true); tp += 8; if (nb4 > n) tb.fill(0, tp + n, tp + nb4); tb.set(u8().subarray(p0, p0 + n), tp); tp += nb4; } else { const C = g(c); if (C) { C.uni[st][sl] = u8().slice(p0, p0 + n); C.ugen = 0; } } };
  const closePass = pa => { curPass = null; emitUni(pa.c); if (pa.kind === 0) { wu8(16); wu8(pa.nc); wu8(pa.hd); if (pa.nc > 0) wbytes(pa.cc); if (pa.hd) wbytes(pa.cd); } else { wu8(17); wu8(pa.nt); wu8(pa.nb); if (pa.nt > 0) wbytes(pa.ct); if (pa.nb > 0) wbytes(pa.cb); } wu32(tp >>> 2); if (tp > 0) wbytes(tb.subarray(0, tp)); tp = 0; };
  const endPass = p => { const pa = g(p); if (pa && curPass === pa) closePass(pa); dropH(p); };
  const flush = (C, wantFence) => {
    if (closed) return null;
    if (curPass) closePass(curPass);
    const doSw = !!(C?.sw && swPending < 4);
    if (doSw) {
      const W = C.sw, T = W.tex, sz = T.w * T.h * 4, pm = W.cv.dataset?.alpha === 'premultiplied';
      tmp40.fill(0); tdv40.setUint32(0, T.id, true); tdv40.setUint32(28, T.w, true); tdv40.setUint32(32, T.h, true); tdv40.setUint32(36, 1, true);
      wu8(21); wu32(pm ? 0 : 0xFFFFFFFE); wbytes(tmp40); wu32(T.w); wu32(T.h); wu32(sz);
      swPending++;
    }
    if (sp <= 8) return wantFence ? Promise.resolve() : null;
    const pay = sb.subarray(0, sp), swW = doSw ? C.sw : null;
    sp = 8; fgen++;
    const p = cl.gfxStream(pay).then(({ ab, q, aux }) => {
      let o = 8;
      for (let k = 0; k < aux && o + 8 <= ab.byteLength; k++) {
        const dlid = q.getUint32(o, true), sz = q.getUint32(o + 4, true); o += 8;
        if (o + sz > ab.byteLength) break;
        if ((dlid === 0 || dlid >= 0xFFFFFFFC) && swW) {
          const pm = swW.cv.dataset?.alpha === 'premultiplied', c2 = swW.c2 || (swW.c2 = swW.cv.getContext('2d', { alpha: pm })), tw = swW.tex.w, th = swW.tex.h, tot = tw * th * 4;
          if (c2 && tot > 0) {
            if (swW.iw !== tw || swW.ih !== th) { swW.iw = tw; swW.ih = th; swW.raw = new Uint8ClampedArray(tot); swW.u32 = new Uint32Array(swW.raw.buffer); swW.px = pm ? new Uint8ClampedArray(tot) : swW.raw; swW.img = new ImageData(swW.px, tw, th); }
            const d32 = swW.u32, np = tot >>> 2; let y0 = 0, y1 = th;
            if (dlid === 0) { if (sz === tot) swW.raw.set(new Uint8Array(ab, o, sz)); else y1 = 0; }
            else if (dlid === 0xFFFFFFFE) { if (sz === np * 3) { if (!(o & 3) && !(np & 3)) { const s32v = new Uint32Array(ab, o, (np >>> 2) * 3); for (let p0 = 0, j = 0; p0 < np; p0 += 4, j += 3) { const w0 = s32v[j], w1 = s32v[j + 1], w2 = s32v[j + 2]; d32[p0] = w0 | 0xff000000; d32[p0 + 1] = (w0 >>> 24) | (w1 << 8) | 0xff000000; d32[p0 + 2] = (w1 >>> 16) | (w2 << 16) | 0xff000000; d32[p0 + 3] = (w2 >>> 8) | 0xff000000; } } else { const s = new Uint8Array(ab, o, sz); for (let p0 = 0, j = 0; p0 < np; p0++, j += 3) d32[p0] = s[j] | (s[j + 1] << 8) | (s[j + 2] << 16) | 0xff000000; } } else y1 = 0; }
            else if (dlid === 0xFFFFFFFD) { const s = new Uint8Array(ab, o, sz), qi = swW.qi || (swW.qi = new Uint32Array(64)); qi.fill(0); let p0 = 0, si = 0, px = 0xff000000, r = 0, g0 = 0, b = 0; while (p0 < np && si < sz) { const b1 = s[si++]; if (b1 === 0xfe) { r = s[si++]; g0 = s[si++]; b = s[si++]; px = (r | (g0 << 8) | (b << 16) | 0xff000000) >>> 0; qi[(r * 3 + g0 * 5 + b * 7) & 63] = px; d32[p0++] = px; } else { const tg = b1 & 0xc0; if (tg === 0xc0) { let rn = (b1 & 63) + 1; while (rn-- > 0 && p0 < np) d32[p0++] = px; } else if (tg === 0) { px = qi[b1]; r = px & 255; g0 = (px >>> 8) & 255; b = (px >>> 16) & 255; d32[p0++] = px; } else if (tg === 0x40) { r = (r + ((b1 >> 4) & 3) - 2) & 255; g0 = (g0 + ((b1 >> 2) & 3) - 2) & 255; b = (b + (b1 & 3) - 2) & 255; px = (r | (g0 << 8) | (b << 16) | 0xff000000) >>> 0; qi[(r * 3 + g0 * 5 + b * 7) & 63] = px; d32[p0++] = px; } else { const b2 = s[si++], vg = (b1 & 63) - 32; r = (r + vg - 8 + ((b2 >> 4) & 15)) & 255; g0 = (g0 + vg) & 255; b = (b + vg - 8 + (b2 & 15)) & 255; px = (r | (g0 << 8) | (b << 16) | 0xff000000) >>> 0; qi[(r * 3 + g0 * 5 + b * 7) & 63] = px; d32[p0++] = px; } } } }
            else if (dlid === 0xFFFFFFFC) { if (!sz) y1 = 0; else { const s = new Uint8Array(ab, o, sz); let si = 0, bMin = 65535, bMax = 0; while (si + 2 <= sz) { const bi = s[si] | (s[si + 1] << 8), px0 = bi << 7, cnt = Math.min(128, np - px0), nb3 = cnt * 3; si += 2; if (cnt <= 0 || si + nb3 > sz) break; if (bi < bMin) bMin = bi; if (bi > bMax) bMax = bi; for (let j = 0; j < cnt; j++, si += 3) d32[px0 + j] = (s[si] | (s[si + 1] << 8) | (s[si + 2] << 16) | 0xff000000) >>> 0; } if (bMin <= bMax) { y0 = Math.floor((bMin << 7) / tw); y1 = Math.min(th, Math.floor(((bMax << 7) + 127) / tw) + 1); } else y1 = 0; } }
            else { if (!sz) y1 = 0; else { let p0 = o, e0 = o + sz, bMin = 65535, bMax = 0; while (p0 + 2 <= e0) { const bi = q.getUint16(p0, true), bo = bi << 9, ln = Math.min(512, tot - bo); p0 += 2; if (ln <= 0 || p0 + ln > e0) break; if (bi < bMin) bMin = bi; if (bi > bMax) bMax = bi; swW.raw.set(new Uint8Array(ab, p0, ln), bo); p0 += ln; } if (bMin <= bMax) { y0 = Math.floor((bMin << 7) / tw); y1 = Math.min(th, Math.floor(((bMax << 7) + 127) / tw) + 1); } else y1 = 0; } }
            if (y1 > y0) {
              if (pm) { const R0 = swW.raw, P0 = swW.px, j0 = y0 * tw * 4, j1 = y1 * tw * 4; for (let j = j0; j < j1; j += 4) { const a = R0[j + 3]; P0[j + 3] = a; if (a > 0 && a < 255) { const f = 255 / a; P0[j] = Math.min(255, (R0[j] * f + 0.5) | 0); P0[j + 1] = Math.min(255, (R0[j + 1] * f + 0.5) | 0); P0[j + 2] = Math.min(255, (R0[j + 2] * f + 0.5) | 0); } else { P0[j] = R0[j]; P0[j + 1] = R0[j + 1]; P0[j + 2] = R0[j + 2]; } } }
              y0 === 0 && y1 === th ? c2.putImageData(swW.img, 0, 0) : c2.putImageData(swW.img, 0, 0, 0, y0, tw, y1 - y0);
            } else c2.putImageData(swW.img, 0, 0, 0, 0, 1, 1);
            globalThis.heFrames = (globalThis.heFrames || 0) + 1;
          }
        } else {
          const d = dls.get(dlid);
          if (d) { dls.delete(dlid); d.data = new Uint8Array(ab.slice(o, o + sz)); d.ok = 1; }
        }
        o += sz;
      }
    }, e => { if (closed) return; nfail++; if (nfail <= 7) console.error('helium-angel:', e.message || e); }).finally(() => { if (doSw) swPending = Math.max(0, swPending - 1); const i = waits.indexOf(p); if (i >= 0) waits.splice(i, 1); });
    waits.push(p);
    return p;
  };
  Object.assign(env, {
    SDL_CreateGPUDevice: () => nh({ angel: 1 }),
    SDL_GetGPUShaderFormats: () => 2,
    SDL_GetGPUDeviceDriver: () => cstr(1024, 'helium-vulkan'),
    SDL_DestroyGPUDevice: h => { flush(null, false); dropH(h); },
    SDL_GPUTextureSupportsFormat: (d, f, t, u) => F[f] && (!(u & 120) || !F[f][0].startsWith('bc') && !F[f][0].startsWith('depth')) && (!(u & 4) || F[f][0].startsWith('depth')) ? 1 : 0,
    SDL_CreateGPUTexture: (d, p) => { const p0 = N(p), fmt = s32(p, 4), ty = s32(p, 0), w = r32(p, 12), h = r32(p, 16), l = r32(p, 20), mips = r32(p, 24), bs = F[fmt]?.[1] || 4, bc = isBc(fmt), h0 = nh({ fmt, bs, bc, w, h, layers: ty === 2 ? 1 : ty === 3 ? 6 : l, depth: ty === 2 ? l : 1, mips, d3: ty === 2 }), id = N(h0); wu8(1); wu32(id); wbytes(u8().subarray(p0, p0 + 36)); return h0; },
    SDL_ReleaseGPUTexture: (d, h) => { const t = g(h); if (t && !t.sw) { wu8(2); wu32(N(h)); dropH(h); } },
    SDL_CreateGPUSampler: (d, p) => { const p0 = N(p), h0 = nh({ smp: 1 }); wu8(3); wu32(N(h0)); wbytes(u8().subarray(p0, p0 + 52)); return h0; },
    SDL_ReleaseGPUSampler: (d, h) => { if (g(h)) { wu8(4); wu32(N(h)); dropH(h); } },
    SDL_CreateGPUBuffer: (d, p) => { const p0 = N(p), h0 = nh({ u: r32(p, 0), sz: r32(p, 4), ph: null, ld: -1, lt: -1 }); wu8(5); wu32(N(h0)); wbytes(u8().subarray(p0, p0 + 12)); return h0; },
    SDL_ReleaseGPUBuffer: (d, h) => { if (g(h)) { wu8(6); wu32(N(h)); dropH(h); } },
    SDL_CreateGPUTransferBuffer: (d, p) => { const n = r32(p, 4), a = R.mmap(n); return a < 0 ? fail('out of memory for a transfer buffer') : nh({ up: r32(p, 0) === 0, n, ptr: a, downs: [] }); },
    SDL_ReleaseGPUTransferBuffer: (d, h) => { const t = g(h); if (!t) return; R.munmap(t.ptr, t.n); dropH(h); },
    SDL_MapGPUTransferBuffer: (d, h) => { const t = g(h); if (!t) return 0n; t.downs = t.downs.filter(x => { if (x.ok !== 1) return true; const o = u8(); if (x.rows <= 1 || x.row === x.prow) o.set(x.data.subarray(0, x.total), t.ptr + x.off); else for (let r = 0; r < x.rows; r++) o.set(x.data.subarray(r * x.row, (r + 1) * x.row), t.ptr + x.off + r * x.prow); return false; }); return BigInt(t.ptr); },
    SDL_UnmapGPUTransferBuffer: () => {},
    SDL_AcquireGPUCommandBuffer: () => nh({ sw: null, uni: [[], [], []], ugen: 0 }),
    SDL_SubmitGPUCommandBuffer: c => { const C = g(c); dropH(c); if (!C?.sw && !dls.size && sp <= 17000000) return 1; if (R.canWait() && C?.sw && swPending >= 4 && waits.length) return Promise.race(waits).then(() => { flush(C, false); return cl.ws?.bufferedAmount > 17000000 && waits.length ? Promise.all(waits).then(() => 1) : 1; }); flush(C, false); return R.canWait() && cl.ws?.bufferedAmount > 17000000 && waits.length ? Promise.all(waits).then(() => 1) : 1; },
    SDL_SubmitGPUCommandBufferAndAcquireFence: c => { const C = g(c), dl = dls.size > 0, p = dl || C?.sw || sp > 17000000 ? flush(C, dl) : null, w = dl ? p : cl.ws?.bufferedAmount > 17000000 && waits.length ? Promise.all(waits) : null, f = { done: !w }; if (w) f.p = w.then(() => { f.done = true; }); dropH(c); return nh(f); },
    SDL_CancelGPUCommandBuffer: c => { dropH(c); return 1; },
    SDL_WaitForGPUFences: (d, all, p, n) => { const fs = []; for (let i = 0; i < n; i++) { const f = g(r64(p, 8 * i)); if (f && !f.done && f.p) fs.push(f.p); } return fs.length && R.canWait() ? (all ? Promise.all(fs) : Promise.race(fs)).then(() => 1) : 1; },
    SDL_ReleaseGPUFence: (d, f) => { dropH(f); },
    SDL_WaitForGPUIdle: () => { const p = flush(null, true); const ws = p ? [...waits, p] : [...waits]; return ws.length && R.canWait() ? Promise.all(ws).then(() => 1) : 1; },
    SDL_BeginGPUCopyPass: c => nh({ c: g(c) }),
    SDL_EndGPUCopyPass: p => { dropH(p); },
    SDL_UploadToGPUBuffer: (cp, s, d) => { const t = g(r64(s, 0)), bid = r64(d, 0), tr = trimUp(g(bid), t.ptr + r32(s, 8), r32(d, 8), r32(d, 12)); if (!tr) return; const [src, dst, n] = tr; if (n <= 16777216) { wu8(13); wu32(bid); wu32(dst); wu32(n); wu8(0); wbytes(u8().subarray(src, src + n)); if (sp > 17000000) flush(null, false); return R.canWait() && cl.ws?.bufferedAmount > 17000000 && waits.length ? Promise.all(waits).then(() => {}) : undefined; } return (async () => { for (let o = 0; o < n; o += 16777216) { const k = Math.min(16777216, n - o); wu8(13); wu32(bid); wu32(dst + o); wu32(k); wu8(0); wbytes(u8().subarray(src + o, src + o + k)); flush(null, false); if (R.canWait() && cl.ws?.bufferedAmount > 17000000 && waits.length) await Promise.all(waits); } })(); },
    SDL_DownloadFromGPUBuffer: (cp, s, d) => { const bid = r64(s, 0), t = g(r64(d, 0)), soff = r32(s, 8), n = r32(s, 12), dlid = nextDl++, q = { dlid, off: r32(d, 8), row: n, prow: n, rows: 1, total: n, ok: 0, data: null }; dls.set(dlid, q); t.downs.push(q); wu8(20); wu32(dlid); wu32(bid); wu32(soff); wu32(n); },
    SDL_UploadToGPUTexture: (cp, s, d) => { const t = g(r64(s, 0)), tid = r64(d, 0), x = g(tid), d0 = N(d), w = r32(d, 28), hh = r32(d, 32), dp = r32(d, 36), ppr = r32(s, 12), rpl = r32(s, 16), src = t.ptr + r32(s, 8), nb = x.bc ? x.bs * Math.ceil(w / 4) * Math.ceil(hh / 4) * dp : x.bs * (ppr || w) * (rpl || hh) * dp; if (nb <= 16777216) { wu8(14); wu32(tid); wu32(ppr); wu32(rpl); wu8(0); wbytes(u8().subarray(d0, d0 + 40)); wu32(nb); wbytes(u8().subarray(src, src + nb)); if (sp > 17000000) flush(null, false); return R.canWait() && cl.ws?.bufferedAmount > 17000000 && waits.length ? Promise.all(waits).then(() => {}) : undefined; } const lay0 = r32(d, 12), y0 = r32(d, 20), z0 = r32(d, 24), rowB = x.bc ? x.bs * Math.ceil(w / 4) : x.bs * (ppr || w), layB = rowB * (x.bc ? Math.ceil(hh / 4) : (rpl || hh)), mr = Math.max(1, Math.floor(16777216 / rowB)) * (x.bc ? 4 : 1); return (async () => { for (let zi = 0; zi < dp; zi++) for (let ry = 0; ry < hh; ry += mr) { const rh = Math.min(mr, hh - ry), bb = rowB * (x.bc ? Math.ceil(rh / 4) : rh), bo = zi * layB + (x.bc ? ry >>> 2 : ry) * rowB; tmp40.set(u8().subarray(d0, d0 + 40)); x.d3 ? tdv40.setUint32(24, z0 + zi, true) : tdv40.setUint32(12, lay0 + zi, true); tdv40.setUint32(20, y0 + ry, true); tdv40.setUint32(32, rh, true); tdv40.setUint32(36, 1, true); wu8(14); wu32(tid); wu32(ppr); wu32(x.bc ? 0 : rh); wu8(0); wbytes(tmp40); wu32(bb); wbytes(u8().subarray(src + bo, src + bo + bb)); flush(null, false); if (R.canWait() && cl.ws?.bufferedAmount > 17000000 && waits.length) await Promise.all(waits); } })(); },
    SDL_DownloadFromGPUTexture: (cp, s, d) => { const tid = r64(s, 0), x = g(tid), t = g(r64(d, 0)), s0 = N(s), w = r32(s, 28), hh = r32(s, 32), dp = r32(s, 36), ppr = r32(d, 12) || w, rpl = r32(d, 16) || hh, row = w * x.bs, prow = ppr * x.bs, sz = row * hh * dp, dlid = nextDl++, q = { dlid, off: r32(d, 8), row, prow, rows: hh * dp, total: sz, ok: 0, data: null }; dls.set(dlid, q); t.downs.push(q); wu8(21); wu32(dlid); wbytes(u8().subarray(s0, s0 + 40)); wu32(w); wu32(hh); wu32(sz); },
    SDL_CreateGPUShader: (d, p) => { const sz = r64(p, 0), cp0 = r64(p, 8), stg = s32(p, 28), nsmp = r32(p, 32), nst = r32(p, 36), nsb = r32(p, 40), nub = r32(p, 44), h0 = nh({ shd: 1 }); wu8(7); wu32(N(h0)); wi32(stg); wu32(nsmp); wu32(nst); wu32(nsb); wu32(nub); wu32(sz); wbytes(u8().subarray(cp0, cp0 + sz)); return h0; },
    SDL_ReleaseGPUShader: (d, h) => { if (g(h)) { wu8(8); wu32(N(h)); dropH(h); } },
    SDL_CreateGPUGraphicsPipeline: (d, p) => { const p0 = N(p), vs = r64(p, 0), fs = r64(p, 8), vbd = r64(p, 16), nvb = r32(p, 24), va = r64(p, 32), nva = r32(p, 40), ctd = r64(p, 136), nct = r32(p, 144), h0 = nh({ gp: 1 }), m = u8(); wu8(9); wu32(N(h0)); wu32(vs); wu32(fs); wu32(nvb); wu32(nva); wu32(nct); wbytes(m.subarray(p0, p0 + 168)); if (nvb > 0) wbytes(m.subarray(vbd, vbd + 16 * nvb)); if (nva > 0) wbytes(m.subarray(va, va + 16 * nva)); if (nct > 0) wbytes(m.subarray(ctd, ctd + 36 * nct)); return h0; },
    SDL_ReleaseGPUGraphicsPipeline: (d, h) => { if (g(h)) { wu8(10); wu32(N(h)); dropH(h); } },
    SDL_CreateGPUComputePipeline: (d, p) => { const p0 = N(p), sz = r64(p, 0), cp0 = r64(p, 8), h0 = nh({ cp: 1 }), m = u8(); wu8(11); wu32(N(h0)); wbytes(m.subarray(p0, p0 + 72)); wu32(sz); wbytes(m.subarray(cp0, cp0 + sz)); return h0; },
    SDL_ReleaseGPUComputePipeline: (d, h) => { if (g(h)) { wu8(12); wu32(N(h)); dropH(h); } },
    SDL_BeginGPURenderPass: (c, ct, n, dt) => { if (curPass) closePass(curPass); const C = g(c), m = u8(), c0 = N(ct), d0 = N(dt), hd = d0 ? 1 : 0; tp = 0; const pa = { c: C, kind: 0, nc: n, hd, cc: n > 0 ? m.slice(c0, c0 + 64 * n) : null, cd: hd ? m.slice(d0, d0 + 32) : null, lu: [] }; curPass = pa; return nh(pa); },
    SDL_EndGPURenderPass: endPass,
    SDL_BeginGPUComputePass: (c, txp, nt, bp, nb) => { if (curPass) closePass(curPass); const C = g(c), m = u8(), t0 = N(txp), b0 = N(bp); tp = 0; const pa = { c: C, kind: 1, nt, nb, ct: nt > 0 ? m.slice(t0, t0 + 24 * nt) : null, cb: nb > 0 ? m.slice(b0, b0 + 16 * nb) : null, lu: [] }; curPass = pa; return nh(pa); },
    SDL_EndGPUComputePass: endPass,
    SDL_BindGPUGraphicsPipeline: (p, h) => tpPush(g(p), 1, N(h)),
    SDL_BindGPUComputePipeline: (p, h) => tpPush(g(p), 2, N(h)),
    SDL_SetGPUViewport: (p, v) => { const q = N(v) >>> 2, T = u32(); tpPush(g(p), 10, T[q], T[q + 1], T[q + 2], T[q + 3]); },
    SDL_SetGPUScissor: (p, r) => { const q = N(r) >>> 2, T = u32(); tpPush(g(p), 11, T[q], T[q + 1], T[q + 2], T[q + 3]); },
    SDL_BindGPUVertexBuffers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 3 | ((s + i) << 8), r64(b, 16 * i), r32(b, 16 * i + 8)); },
    SDL_BindGPUIndexBuffer: (p, b, sz) => tpPush(g(p), 4 | ((sz ? 1 : 0) << 8), r64(b, 0), r32(b, 8)),
    SDL_BindGPUVertexSamplers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 5 | (0 << 8) | ((s + i) << 16), r64(b, 16 * i), r64(b, 16 * i + 8)); },
    SDL_BindGPUFragmentSamplers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 5 | (1 << 8) | ((s + i) << 16), r64(b, 16 * i), r64(b, 16 * i + 8)); },
    SDL_BindGPUComputeSamplers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 5 | (2 << 8) | ((s + i) << 16), r64(b, 16 * i), r64(b, 16 * i + 8)); },
    SDL_BindGPUVertexStorageTextures: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 7 | (0 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_BindGPUFragmentStorageTextures: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 7 | (1 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_BindGPUComputeStorageTextures: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 7 | (2 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_BindGPUVertexStorageBuffers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 8 | (0 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_BindGPUFragmentStorageBuffers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 8 | (1 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_BindGPUComputeStorageBuffers: (p, s, b, n) => { const pa = g(p); if (pa) for (let i = 0; i < n; i++) tpPush(pa, 8 | (2 << 8) | ((s + i) << 16), r64(b, 8 * i)); },
    SDL_PushGPUVertexUniformData: (c, s, p, n) => pushUni(c, 0, s, N(p), n),
    SDL_PushGPUFragmentUniformData: (c, s, p, n) => pushUni(c, 1, s, N(p), n),
    SDL_PushGPUComputeUniformData: (c, s, p, n) => pushUni(c, 2, s, N(p), n),
    SDL_DrawGPUPrimitives: (p, nv, ni, fv, fi) => tpPush(g(p), 12, nv, ni, fv, fi),
    SDL_DrawGPUIndexedPrimitives: (p, nx, ni, fx, vo, fi) => tpPush(g(p), 13, nx, ni, fx, vo >>> 0, fi),
    SDL_DrawGPUIndexedPrimitivesIndirect: (p, b, o, n) => tpPush(g(p), 14 | ((n & 0xFFFFFF) << 8), N(b), o),
    SDL_DispatchGPUCompute: (p, x, y, z) => tpPush(g(p), 15, x, y, z),
    SDL_SubmitGPUTape: (p, ptr, words) => { const nw = N(words); if (!N(p)) return 1; const pa = g(p); if (!pa || nw <= 0) return 1; const T = u32(), M8 = u8(); let i = N(ptr) >>> 2, r0 = i; const e = i + nw; while (i < e) { const w0 = T[i], op = w0 & 255; if (op === 9) { if (i > r0) twbytes(M8.subarray(r0 << 2, i << 2)); const nb = T[i + 1], uw = (nb + 3) >>> 2, k = (((w0 >>> 8) & 3) << 3) | ((w0 >>> 16) & 7), pv = pa.lu[k]; let eq = !!(pv && pv.length === uw); if (eq) for (let j = 0; j < uw; j++) if (pv[j] !== T[i + 2 + j]) { eq = false; break; } if (!eq) { const nx = pv && pv.length === uw ? pv : (pa.lu[k] = new Uint32Array(uw)); nx.set(T.subarray(i + 2, i + 2 + uw)); twbytes(M8.subarray(i << 2, (i + 2 + uw) << 2)); } i += 2 + uw; r0 = i; } else { const ln = OL[op]; if (!ln) break; i += ln; } } if (i > r0) twbytes(M8.subarray(r0 << 2, i << 2)); return 1; },
    SDL_BlitGPUTexture: (c, b) => { const b0 = N(b); wu8(18); wbytes(u8().subarray(b0, b0 + 96)); },
    SDL_GenerateMipmapsForGPUTexture: (c, h) => { wu8(19); wu32(N(h)); },
    SDL_ClaimWindowForGPUDevice: (d, h) => { const W = win(h); if (!W) return fail('no canvas', 0); W.he = 1; W.c2 = W.cv.getContext('2d', { alpha: W.cv.dataset?.alpha === 'premultiplied' }); W.tex = { sw: 1, fmt: 4, bs: 4, bc: false, mips: 1, layers: 1, w: 0, h: 0, id: 0 }; W.th = nh(W.tex); W.tex.id = N(W.th); return 1; },
    SDL_ReleaseWindowFromGPUDevice: (d, h) => { const W = win(h); if (W?.tex?.w) { wu8(2); wu32(W.tex.id); W.tex.w = W.tex.h = 0; } },
    SDL_WaitAndAcquireGPUSwapchainTexture: (c, h, tp, wp, hp) => {
      const W = win(h), C = g(c), go = () => {
        if (closed || !W?.he) return 0;
        fit(W); const T0 = W.tex, w = Math.max(1, W.cv.width), hh = Math.max(1, W.cv.height);
        if (T0.w !== w || T0.h !== hh) {
          tmp36.fill(0); tdv36.setInt32(0, 0, true); tdv36.setInt32(4, 4, true); tdv36.setUint32(8, 3, true); tdv36.setUint32(12, w, true); tdv36.setUint32(16, hh, true); tdv36.setUint32(20, 1, true); tdv36.setUint32(24, 1, true); tdv36.setInt32(28, 0, true);
          wu8(1); wu32(T0.id); wbytes(tmp36); T0.w = w; T0.h = hh;
        }
        if (C) C.sw = W;
        w64(tp, 0, W.th); w32(wp, 0, w); w32(hp, 0, hh); return 1;
      };
      if (!W?.he) return 0;
      return !R.canWait() ? (swPending >= 4 ? (w64(tp, 0, 0), 1) : go()) : H.raf() ? go() : nextFrame().then(go);
    }
  });
  return { stats: () => ({ errors: nfail, gpu: 'helium-vulkan ' + (cl.info?.name || '') }), close: () => { closed = true; cl.close(); }, idle: () => Promise.all(waits) };
}
