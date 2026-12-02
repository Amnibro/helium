import * as H from './hgpu.js';import K from './wgsl_helper_buf.js';
export default async()=>{const d=await H.device();if(!d)return{err:'no webgpu'};const errs={};for(const n in K){const e=await H.check(d,K[n]);if(e.length)errs[n]=e;}if(Object.keys(errs).length)return{errs};
const count=1000,q=count/4,sol=new Uint32Array(q),sol2=new Uint32Array(q),w=new Float32Array(count),out=new Float32Array(count).fill(1);for(let i=0;i<q;i++){const a=(i*37+11)%7,b=(i*53+7)%5;sol[i]=(a|(b<<8)|((a+b)<<16)|((i%3)<<24))>>>0;sol2[i]=(b|(a<<8)|((i%4)<<16)|(((a*b)%9)<<24))>>>0;}for(let i=0;i<count;i++)w[i]=(i%13)*0.125+0.5;
const bs=H.buffer(d,sol),bs2=H.buffer(d,sol2),bw=H.buffer(d,w),bo=H.buffer(d,out),bh=H.buffer(d,count),bo2=H.buffer(d,count);
await H.run(d,K.tag,count,{count},{sol:bs,w:bw,out:bo,hits:bh});await H.run(d,K.tag2,count,{count},{a:bs,b:bs2,out:bo2});
return{out:[...await H.read(d,bo)],hits:[...await H.read(d,bh,Uint32Array)],o2:[...await H.read(d,bo2,Uint32Array)]};};
