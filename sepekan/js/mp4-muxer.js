// Pengemas MP4 mini (H.264 + AAC/Opus) tanpa library.
// Semua sampel per trek ditaruh dalam satu chunk; moov diletakkan sebelum mdat (siap streaming).
// shortcut: offset 32-bit (stco), cukup untuk file < 4 GB — ganti ke co64 bila perlu video sangat panjang.
export function muxMP4(o) { // o: {width,height,video:{samples:[{data,pts,key}],avcC,timescale,frameDur}, audio:{samples:[{data,dur}],codec:'aac'|'opus',asc,preskip,sampleRate,channels}}
  const enc=new TextEncoder();
  const u8=(...a)=>new Uint8Array(a);
  const u16=v=>u8(v>>8&255,v&255), u32=v=>u8(v>>>24&255,v>>16&255,v>>8&255,v&255), i32=v=>u32(v>>>0);
  const cat=arr=>{let n=0;for(const a of arr)n+=a.length;const r=new Uint8Array(n);let p=0;for(const a of arr){r.set(a,p);p+=a.length;}return r;};
  const box=(type,...parts)=>{const body=cat(parts.flat());return cat([u32(body.length+8),enc.encode(type),body]);};
  const fbox=(type,ver,flags,...parts)=>box(type,u8(ver,flags>>16&255,flags>>8&255,flags&255),...parts);
  const zeros=n=>new Uint8Array(n);
  const MAT=[0x00010000,0,0,0,0x00010000,0,0,0,0x40000000].map(u32);
  const V=o.video, A=o.audio;
  const vDurTs=V.samples.length*V.frameDur; // in V.timescale
  const aDurTs=A?A.samples.reduce((s,x)=>s+x.dur,0):0;
  const movieDurMs=Math.round(Math.max(vDurTs/V.timescale, A?aDurTs/A.sampleRate:0)*1000);
  const sttsBox=durs=>{const runs=[];for(const d of durs){const l=runs[runs.length-1];if(l&&l[1]===d)l[0]++;else runs.push([1,d]);}
    return fbox('stts',0,0,u32(runs.length),...runs.map(r=>[u32(r[0]),u32(r[1])]));};
  const stszBox=s=>fbox('stsz',0,0,u32(0),u32(s.length),...s.map(x=>u32(x.data.length)));
  const stscBox=n=>fbox('stsc',0,0,u32(1),u32(1),u32(n),u32(1));
  const stcoBox=off=>fbox('stco',0,0,u32(1),u32(off));
  const dinf=box('dinf',fbox('dref',0,0,u32(1),fbox('url ',0,1)));
  function vTrak(off){
    const s=V.samples, n=s.length;
    const avc1=box('avc1',zeros(6),u16(1),zeros(16),u16(o.width),u16(o.height),u32(0x00480000),u32(0x00480000),u32(0),u16(1),zeros(32),u16(0x18),u16(0xffff),box('avcC',V.avcC));
    const keys=[];s.forEach((x,i)=>{if(x.key)keys.push(i+1);});
    const parts=[fbox('stsd',0,0,u32(1),avc1),sttsBox(s.map(()=>V.frameDur))];
    const offs=s.map((x,i)=>x.pts-i*V.frameDur); if(offs.some(v=>v!==0)){const runs=[];for(const d of offs){const l=runs[runs.length-1];if(l&&l[1]===d)l[0]++;else runs.push([1,d]);}parts.push(fbox('ctts',1,0,u32(runs.length),...runs.map(r=>[u32(r[0]),i32(r[1])])));}
    parts.push(fbox('stss',0,0,u32(keys.length),...keys.map(u32)),stscBox(n),stszBox(s),stcoBox(off));
    return box('trak',
      fbox('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(movieDurMs),zeros(8),u16(0),u16(0),u16(0),u16(0),...MAT,u32(o.width<<16),u32(o.height<<16)),
      box('mdia',fbox('mdhd',0,0,u32(0),u32(0),u32(V.timescale),u32(vDurTs),u16(0x55c4),u16(0)),
        fbox('hdlr',0,0,u32(0),enc.encode('vide'),zeros(12),enc.encode('VideoHandler\0')),
        box('minf',fbox('vmhd',0,1,zeros(8)),dinf,box('stbl',...parts))));}
  function esds(asc){const dsi=cat([u8(5,asc.length),asc]);const dcd=cat([u8(4,13+dsi.length,0x40,0x15,0,0,0),u32(0),u32(0),dsi]);const sl=u8(6,1,2);
    const es=cat([u8(3,3+dcd.length+sl.length),u16(1),u8(0),dcd,sl]);return fbox('esds',0,0,es);}
  function aTrak(off){
    const s=A.samples,n=s.length;
    const head=[zeros(6),u16(1),zeros(8),u16(A.channels),u16(16),u16(0),u16(0),u32(A.sampleRate<<16)];
    const entry=A.codec==='aac'?box('mp4a',...head,esds(A.asc)):box('Opus',...head,box('dOps',u8(0,A.channels),u16(A.preskip),u32(A.sampleRate),u16(0),u8(0)));
    return box('trak',
      fbox('tkhd',0,3,u32(0),u32(0),u32(2),u32(0),u32(movieDurMs),zeros(8),u16(0),u16(1),u16(0x0100),u16(0),...MAT,u32(0),u32(0)),
      box('mdia',fbox('mdhd',0,0,u32(0),u32(0),u32(A.sampleRate),u32(aDurTs),u16(0x55c4),u16(0)),
        fbox('hdlr',0,0,u32(0),enc.encode('soun'),zeros(12),enc.encode('SoundHandler\0')),
        box('minf',fbox('smhd',0,0,u16(0),u16(0)),dinf,box('stbl',fbox('stsd',0,0,u32(1),entry),sttsBox(s.map(x=>x.dur)),stscBox(n),stszBox(s),stcoBox(off)))));}
  const ftyp=box('ftyp',enc.encode('isom'),u32(512),enc.encode('isomiso2avc1mp41'));
  const build=(vo,ao)=>box('moov',fbox('mvhd',0,0,u32(0),u32(0),u32(1000),u32(movieDurMs),u32(0x00010000),u16(0x0100),zeros(10),...MAT,zeros(24),u32(A?3:2)),vTrak(vo),...(A?[aTrak(ao)]:[]));
  const vBytes=V.samples.reduce((s,x)=>s+x.data.length,0), aBytes=A?A.samples.reduce((s,x)=>s+x.data.length,0):0;
  const moovLen=build(0,0).length, base=ftyp.length+moovLen+8;
  const moov=build(base,base+vBytes);
  const mdatHead=cat([u32(8+vBytes+aBytes),enc.encode('mdat')]);
  return new Blob([ftyp,moov,mdatHead,...V.samples.map(x=>x.data),...(A?A.samples.map(x=>x.data):[])],{type:'video/mp4'});
}
