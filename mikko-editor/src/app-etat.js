/* ───────── Appli : état, historique, affichage ───────── */
const $=q=>document.querySelector(q),dpr=()=>Math.min(2,devicePixelRatio||1);
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){const v=p[a];if(v==null||v===false)continue;if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else if(a==='html')e.innerHTML=v;else if(a==='style')e.style.cssText=v;else if(a in e&&a!=='list'&&a!=='type')e[a]=v;else e.setAttribute(a,v===true?'':v)}for(const c of k.flat(9))if(c!=null&&c!==false)e.append(c);return e};
const svg=p=>{const s=document.createElement('span');s.innerHTML=`<svg viewBox="0 0 20 20" aria-hidden="true">${p}</svg>`;return s.firstChild};
const opt={tool:'move',fg:'#ffffff',bg:'#14141a',auto:true,snap:true,grid:false,safe:false,
 brush:{size:60,hard:70,op:100,flow:100},eraser:{size:80,hard:70,op:100,flow:100},heal:{size:80,hard:30,op:60,flow:100,mode:'mend'},
 marq:'rect',lasso:'free',feather:0,tol:32,contig:true,all:true,grad:'linear',gradT:false,shape:'rect',pts:5,radius:0,ratio:'libre',font:'Anton'};
const docs=[];let cur=-1;const D=()=>docs[cur];
let clip=null,flt=null,busy=0,comp=null,compS=0,needComp=false,needView=false,needOver=false,raf=0,live=false;
const toast=(m,t=3600,act_)=>{const e=$('#toast');e.replaceChildren(h('span',{},m),...(act_?[h('button',{onclick:()=>{e.textContent='';act_.f()}},act_.l)]:[]));clearTimeout(toast.t);toast.t=setTimeout(()=>e.textContent='',t)};
async function work(msg,fn){$('#busy').textContent=msg;$('#busy').hidden=false;busy++;await new Promise(r=>setTimeout(r,40));try{return await fn()}catch(e){console.error(e);toast(e.message||'Une erreur est survenue.',6000)}finally{if(!--busy)$('#busy').hidden=true}}

function addDoc(doc,active){docs.push({doc,sel:null,active:active||[doc.layers.at(-1)?.id].filter(Boolean),maskEdit:false,hist:[{doc,sel:null,label:'Ouverture'}],hi:0,view:null});cur=docs.length-1;fit();ui();later()}
function commit(label){const d=D();const c=d.hist[d.hi];if(c.doc===d.doc&&c.sel===d.sel)return ui();
  d.hist.length=d.hi+1;d.hist.push({doc:d.doc,sel:d.sel,label});d.hi++;
  let seen=new Set(),sum=0,i=d.hist.length-1;const add=c=>{if(c&&!seen.has(c)){seen.add(c);sum+=c.width*c.height*4}};
  for(;i>0;i--){walk(d.hist[i].doc.layers,n=>{add(n.canvas);add(n.mask?.canvas);add(n.frozen?.canvas);add(n.src?.canvas)});if(sum>12e8||d.hist.length-i>80)break}
  if(i>0){d.hist.splice(0,i);d.hi-=i}
  ui();redraw();later()}
function step(k){const d=D();if(!d)return;endText();if(flt)cancelFilter();const i=clamp(d.hi+k,0,d.hist.length-1);if(i===d.hi)return;d.hi=i;d.doc=d.hist[i].doc;d.sel=d.hist[i].sel;d.crop=null;d.active=d.active.filter(id=>find(d.doc.layers,id));if(!act())d.maskEdit=false;ui();redraw();later()}
const setLayers=(ls,d=D())=>{d.doc={...d.doc,layers:ls};redraw()};
const patch=(id,p)=>setLayers(mapNode(D().doc.layers,id,n=>({...n,...(typeof p==='function'?p(n):p)})));
const act=()=>{const d=D();return d&&d.active.length===1?find(d.doc.layers,d.active[0]):null};
const acts=()=>{const d=D();if(!d)return[];const s=new Set(d.active),o=[];walk(d.doc.layers,(n,_,p)=>{if(s.has(n.id))o.push(n)});return o.filter(n=>!o.some(g=>g!==n&&g.children&&find(g.children,n.id)))};
const pick=(ids,keep)=>{const d=D();d.active=ids;if(!keep)d.maskEdit=false;ui();over()};
/* insère au-dessus du calque actif */
function insert(n,at_){const d=D(),a=at_||d.active.at(-1),ls=d.doc.layers;let done=false;const put=l=>l.flatMap(k=>{if(k.id===a){done=true;if(k.type==='group'&&k.open!==false&&!at_)return[{...k,children:[...k.children,...[n].flat()]}];return[k,...[n].flat()]}return k.children?[{...k,children:put(k.children)}]:[k]});
  const r=put(ls);setLayers(done?r:[...ls,...[n].flat()]);d.active=[n].flat().map(k=>k.id);d.maskEdit=false}

/* ── affichage ── */
const V=$('#view'),O=$('#over');
const redraw=()=>{needComp=true;kick()},view=()=>{needView=true;kick()},over=()=>{needOver=true;kick()};
const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const wantS=d=>{const s=d.view.z*dpr();return s>.72?1:Math.max(.02,s)};
let zoomT=0;
function frame(){raf=0;const d=D();if(!d||!d.view)return;
  if(needComp){const t=performance.now();if(comp)free(comp);let s=wantS(d);if(live&&s*s*d.doc.w*d.doc.h>6e6)s=Math.sqrt(6e6/(d.doc.w*d.doc.h));comp=render(d.doc,s,d.active[0]);compS=s;needComp=false;needView=true;frame.ms=performance.now()-t;needSrc()}
  if(needView){paintView(d);needView=false;needOver=true}
  if(needOver){paintOver(d);needOver=false}}
let checker=null;
function paintView(d){const k=dpr(),w=V.clientWidth*k,hh=V.clientHeight*k;if(V.width!==Math.round(w)||V.height!==Math.round(hh)){V.width=w;V.height=hh}
  const x=X(V),v=d.view;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,V.width,V.height);const X0=Math.round(v.x*k),Y0=Math.round(v.y*k),W=Math.round(d.doc.w*v.z*k),H=Math.round(d.doc.h*v.z*k);
  if(!checker){const c=mk(16*k,16*k),y=X(c);y.fillStyle='#fff';y.fillRect(0,0,99,99);y.fillStyle='#dcd8d9';y.fillRect(0,0,8*k,8*k);y.fillRect(8*k,8*k,8*k,8*k);checker=x.createPattern(c,'repeat')}
  x.shadowColor='#0005';x.shadowBlur=18*k;x.fillStyle='#fff';x.fillRect(X0,Y0,W,H);x.shadowColor='transparent';x.fillStyle=checker;x.fillRect(X0,Y0,W,H);
  x.imageSmoothingEnabled=v.z*k<2;x.imageSmoothingQuality='high';if(comp)x.drawImage(comp,X0,Y0,W,H);$('#zfit').textContent=Math.round(v.z*100)+' %'}
function fit(){const d=D();if(!d)return;const w=V.clientWidth||600,hh=V.clientHeight||600,pw=w<600?16:64,t=52,b=78,z=Math.min((w-pw*2)/d.doc.w,(hh-t-b)/d.doc.h,4);d.view={z,x:(w-d.doc.w*z)/2,y:t+(hh-t-b-d.doc.h*z)/2};redraw()}
function zoomAt(f,cx=V.clientWidth/2,cy=V.clientHeight/2){const v=D().view,z=clamp(v.z*f,.02,32);f=z/v.z;v.x=cx-(cx-v.x)*f;v.y=cy-(cy-v.y)*f;v.z=z;view();clearTimeout(zoomT);zoomT=setTimeout(()=>{if(D()&&Math.abs(wantS(D())-compS)>.004)redraw()},140);placeTed()}
const toDoc=(x,y)=>{const v=D().view;return[(x-v.x)/v.z,(y-v.y)/v.z]};
let ants=0;setInterval(()=>{if(D()?.sel&&!document.hidden&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&D().sel.n<40000){ants=(ants+1)%8;over()}},110);

/* cadre de transformation */
function frameBox(){const a=acts().filter(n=>n.visible&&n.type!=='adjust');if(!a.length)return null;if(a.length===1&&a[0].type!=='group'){const b=localBox(a[0]);return b&&{m:a[0].m,b,ids:[a[0].id]}}const b=a.reduce((r,n)=>union(r,docBox(n)),null);return b&&{m:I,b,ids:a.map(n=>n.id)}}
const HS=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]];
const scr=(p)=>{const v=D().view;return[p[0]*v.z+v.x,p[1]*v.z+v.y]};
const hpos=(f,q)=>scr(at(f.m,f.b.x+f.b.w*q[0],f.b.y+f.b.h*q[1]));
function rotPos(f){const a=hpos(f,[.5,0]),c=hpos(f,[.5,1]),l=Math.hypot(a[0]-c[0],a[1]-c[1])||1;return[a[0]+(a[0]-c[0])/l*26,a[1]+(a[1]-c[1])/l*26]}
let guides=[],ptr=null,drag=null,space=false;
const isPaint=()=>['brush','eraser','heal'].includes(opt.tool);
const hot=()=>getComputedStyle($('#insp')).getPropertyValue('--hot')&&(hot.c||=(()=>{const e=h('i',{style:'color:var(--hot)'});document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c})());
new MutationObserver(()=>{hot.c=null;over()}).observe(document.documentElement,{attributes:true});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{hot.c=null;over()});
function paintOver(d){const k=dpr();if(O.width!==V.width||O.height!==V.height){O.width=V.width;O.height=V.height}const x=X(O),v=d.view,c='#dded2e';x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,O.width,O.height);x.setTransform(k,0,0,k,0,0);x.shadowColor='#14141a';x.shadowBlur=2.5*k;
  const line=(a,b,col=c,w=1.2)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
  const doc=(X0,Y0,W,H)=>{const a=scr([X0,Y0]);return[a[0],a[1],W*v.z,H*v.z]};
  if(opt.grid){for(const f of[1/3,.5,2/3]){line(scr([d.doc.w*f,0]),scr([d.doc.w*f,d.doc.h]),f===.5?c:'#8888',1);line(scr([0,d.doc.h*f]),scr([d.doc.w,d.doc.h*f]),f===.5?c:'#8888',1)}}
  if(opt.safe){x.setLineDash([6,5]);x.strokeStyle=c;x.lineWidth=1.2;const r=d.doc.h/d.doc.w,story=r>1.6,tp=story?.13:.05,bt=story?.17:.05;x.strokeRect(...doc(d.doc.w*.06,d.doc.h*tp,d.doc.w*.88,d.doc.h*(1-tp-bt)));x.setLineDash([])}
  if(d.sel){x.save();x.translate(v.x,v.y);x.scale(v.z,v.z);x.lineWidth=1/v.z;x.strokeStyle='#fff';x.stroke(d.sel.path);x.strokeStyle='#000';x.setLineDash([4/v.z,4/v.z]);x.lineDashOffset=-ants/v.z;x.stroke(d.sel.path);x.restore()}
  if(opt.tool==='move'&&!flt&&ted.hidden){const f=frameBox();if(f){const p=[[0,0],[1,0],[1,1],[0,1]].map(q=>hpos(f,q));x.strokeStyle=c;x.lineWidth=1.5;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath();x.stroke();
    if(!acts().some(n=>n.locked)){const r=rotPos(f);line(hpos(f,[.5,0]),r,c,1.5);x.fillStyle='#fff';x.beginPath();x.arc(...r,5,0,7);x.fill();x.stroke();for(const q of HS){const a=hpos(f,q);x.beginPath();x.rect(a[0]-4,a[1]-4,8,8);x.fill();x.stroke()}}}}
  for(const g of guides)g.x!=null?line([g.x*v.z+v.x,0],[g.x*v.z+v.x,9999],c,1):line([0,g.y*v.z+v.y],[9999,g.y*v.z+v.y],c,1);
  if(opt.tool==='crop'&&d.crop){const q=doc(d.crop.x,d.crop.y,d.crop.w,d.crop.h);x.fillStyle='#000a';x.beginPath();x.rect(0,0,9999,9999);x.rect(...q);x.fill('evenodd');x.strokeStyle='#fff';x.lineWidth=1.5;x.strokeRect(...q);x.strokeStyle='#fff8';x.lineWidth=1;for(const f of[1/3,2/3]){x.beginPath();x.moveTo(q[0]+q[2]*f,q[1]);x.lineTo(q[0]+q[2]*f,q[1]+q[3]);x.moveTo(q[0],q[1]+q[3]*f);x.lineTo(q[0]+q[2],q[1]+q[3]*f);x.stroke()}x.fillStyle='#fff';for(const s of HS)x.fillRect(q[0]+q[2]*s[0]-5,q[1]+q[3]*s[1]-5,10,10)}
  if(flt?.q){const P=flt.q.map(scr);x.strokeStyle=c;x.lineWidth=1.5;x.beginPath();P.forEach((q,i)=>x[i?'lineTo':'moveTo'](...q));x.closePath();x.stroke();x.fillStyle='#fff';for(const q of P){x.beginPath();x.arc(...q,7,0,7);x.fill();x.stroke()}}
  if(opt.tool==='pen'){let k=pen,cl=false;const n=act();if(!k&&n?.kind==='path'){cl=n.closed;k=null;const all=n.nodes;k=all.map(q=>{const a=at(n.m,q.x*n.w,q.y*n.h),b=at(n.m,q.ix*n.w,q.iy*n.h),z=at(n.m,q.ox*n.w,q.oy*n.h);return{x:a[0],y:a[1],ix:b[0],iy:b[1],ox:z[0],oy:z[1],s:q.s}})}
    if(k){x.strokeStyle=c;x.lineWidth=1.5;x.beginPath();k.forEach((q,i)=>{if(!i||q.s)return x.moveTo(...scr([q.x,q.y]));const a=k[i-1];x.bezierCurveTo(...scr([a.ox,a.oy]),...scr([q.ix,q.iy]),...scr([q.x,q.y]))});x.stroke();x.fillStyle='#fff';for(const q of k){const a=scr([q.x,q.y]);for(const z of[[q.ix,q.iy],[q.ox,q.oy]]){const b=scr(z);if(Math.hypot(a[0]-b[0],a[1]-b[1])>3){line(a,b,c,1);x.beginPath();x.arc(...b,3.500,0,7);x.fill();x.stroke()}}x.fillRect(a[0]-4,a[1]-4,8,8);x.strokeRect(a[0]-4,a[1]-4,8,8)}}}
  if(drag?.over)drag.over(x,v,c);
  if(opt.tool==='heal'&&opt.heal.mode==='clone'&&d.src){const p=scr(d.src);x.strokeStyle='#fff';x.lineWidth=3;const cr=()=>{x.beginPath();x.moveTo(p[0]-7,p[1]);x.lineTo(p[0]+7,p[1]);x.moveTo(p[0],p[1]-7);x.lineTo(p[0],p[1]+7);x.stroke()};cr();x.strokeStyle='#000';x.lineWidth=1.2;cr()}
  if(isPaint()&&ptr&&!space){const r=Math.max(1.5,opt[opt.tool].size/2*v.z);x.lineWidth=2.4;x.strokeStyle='#0007';x.beginPath();x.arc(ptr[0],ptr[1],r,0,7);x.stroke();x.lineWidth=1.2;x.strokeStyle='#fff';x.stroke()}}

/* ── polices ── */
const GF={Anton:'','Archivo Black':'','Bebas Neue':'','League Gothic':'',Oswald:'300;400;500;600;700','Barlow Condensed':'300;400;500;600;700;800;900','Big Shoulders Display':'400;700;900','Fjalla One':'',Staatliches:'','Alfa Slab One':'','Dela Gothic One':'','Climate Crisis':'',Bungee:'','Bungee Shade':'','Rubik Mono One':'','Black Ops One':'',Monoton:'',Righteous:'',Audiowide:'',Orbitron:'400;700;900',Michroma:'',Unbounded:'300;400;700;900',Syne:'400;600;700;800',Montserrat:'300;400;500;600;700;800;900',Poppins:'300;400;500;600;700;800;900',Inter:'300;400;500;600;700;800;900','Space Grotesk':'300;400;500;600;700','DM Sans':'300;400;500;700;900',Raleway:'300;400;600;700;900','Playfair Display':'400;700;900','DM Serif Display':'','Abril Fatface':'','Bodoni Moda':'400;700;900','Cormorant Garamond':'300;400;600;700',Lobster:'',Pacifico:'','Permanent Marker':'','Rock Salt':'','Caveat':'400;700',Yellowtail:'','Great Vibes':'',Sacramento:'','Mr Dafoe':'','Press Start 2P':'',VT323:''};
const GF0={...GF};
const SYS=['Arial','Helvetica Neue','Georgia','Impact','Times New Roman','Courier New','Futura','Avenir Next','Gill Sans','Didot','Verdana'];
const allFonts=()=>[...new Set([...lib.map(f=>f.family),...Object.keys(GF),...SYS])];const _fl=new Map();
function loadFamily(f){if(!(f in GF))return Promise.resolve();if(!_fl.has(f))_fl.set(f,new Promise(ok=>{const l=h('link',{rel:'stylesheet',href:gcss(f,GF[f]),onload:ok,onerror:()=>{_fl.delete(f);ok()}});document.head.append(l)}));return _fl.get(f)}
const _fr=new Set();async function ensureFont(n,quiet){if(n.runs)await Promise.all(stylesOf(n).slice(1).map(q=>ensureFont(q,true)));const k=`${n.italic?'italic ':''}${n.weight} 40px "${n.font}"`;if(_fr.has(k))return;await loadFamily(n.font);let r=[];try{r=await document.fonts.load(k,(n.text||'Ag').slice(0,60))}catch{}if(r.length)_loaded.add(n.font);if(_fr.has(k))return;_fr.add(k);bump();if(!quiet){redraw();placeTed()}}

/* ── mémoire du navigateur ── */
let _db;const idbOpen=()=>_db||=new Promise((ok,ko)=>{const r=indexedDB.open('mikko-editor',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function idb(op,k,v){const db=await idbOpen();return new Promise((ok,ko)=>{const t=db.transaction('kv',op==='put'||op==='delete'?'readwrite':'readonly'),s=t.objectStore('kv');const r=op==='put'?s.put(v,k):op==='keys'?s.getAllKeys():s[op](k);t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>ko(t.error)})}
addEventListener('visibilitychange',()=>{if(document.hidden&&docs.length&&!drag&&!flt){clearTimeout(saveT);autosave()}});
const _bl=new WeakMap();const toBlob=(c,t='image/png',q)=>new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(Error('Image trop grande pour ce navigateur.')),t,q));
let saveT=0,saving=false;const later=()=>{clearTimeout(saveT);saveT=setTimeout(autosave,900)};
async function autosave(){if(saving||drag||busy||flt)return later();saving=true;try{const blobs=[],ix=new Map();const c2=async c=>{if(!ix.has(c)){let b=_bl.get(c);if(!b){b=await toBlob(c);_bl.set(c,b)}ix.set(c,blobs.push(b)-1)}return{$c:ix.get(c)}};
  const sm=new Map(),serS=async s=>{if(!sm.has(s)){const o={id:s.id,name:s.name,ft:s.ft,data:s.data,w:s.w,h:s.h,edited:!!s.edited,canvas:null,doc:null};sm.set(s,o);if(s.canvas)o.canvas=await c2(s.canvas);if(s.doc){const l=[];for(const n of s.doc.layers)l.push(await ser(n));o.doc={...s.doc,layers:l}}}return sm.get(s)};
  const ser=async n=>{const o={...n};if(n.src)o.src=await serS(n.src);if(n.canvas)o.canvas=await c2(n.canvas);if(n.mask)o.mask={...n.mask,canvas:await c2(n.mask.canvas)};if(n.frozen)o.frozen={...n.frozen,canvas:await c2(n.frozen.canvas)};if(n.children){o.children=[];for(const k of n.children)o.children.push(await ser(k))}return o};
  const out=[];for(const d of docs){const ls=[];for(const n of d.doc.layers)ls.push(await ser(n));out.push({doc:{...d.doc,layers:ls},active:d.active,parent:d.parent&&docs.includes(d.parent.d)?{i:docs.indexOf(d.parent.d),id:d.parent.id,w:d.parent.w}:null})}await idb('put','session',{docs:out,cur,blobs})}catch(e){console.warn('Sauvegarde locale indisponible',e)}finally{saving=false}}
async function restore(){const s=await idb('get','session');if(!s?.docs?.length)return false;const cs=await Promise.all(s.blobs.map(async b=>{const i=await createImageBitmap(b),c=mk(i.width,i.height);X(c).drawImage(i,0,0);_bl.set(c,b);return c}));
  const sm=new Map(),deS=s=>{if(!sm.has(s)){const o={...s,canvas:s.canvas?cs[s.canvas.$c]:null};sm.set(s,o);if(s.doc)o.doc={...s.doc,layers:s.doc.layers.map(de)}}return sm.get(s)};
  const de=n=>{const o={...n};if(n.src)o.src=deS(n.src);if(n.canvas)o.canvas=cs[n.canvas.$c];if(n.mask)o.mask={...n.mask,canvas:cs[n.mask.canvas.$c]};if(n.frozen)o.frozen={...n.frozen,canvas:cs[n.frozen.canvas.$c]};if(n.children)o.children=n.children.map(de);return o};
  for(const d of s.docs)addDoc({...d.doc,layers:d.doc.layers.map(de)},d.active);s.docs.forEach((d,i)=>{if(d.parent)docs[i].parent={d:docs[d.parent.i],id:d.parent.id,w:d.parent.w}});cur=clamp(s.cur,0,docs.length-1);fit();ui();libReady.p.then(()=>{for(const d of docs)walk(d.doc.layers,n=>n.type==='text'&&ensureFont(n))});return true}

/* ── sélections ── */
function mkSel(c){const k=Math.min(1,1400/Math.max(c.width,c.height)),a=k<1?mk(c.width*k,c.height*k):c;if(k<1)X(a).drawImage(c,0,0,a.width,a.height);const w=a.width,hh=a.height,d=X(a).getImageData(0,0,w,hh).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<hh&&d[(y*w+x)*4+3]>127,p=new Path2D(),sx=c.width/w,sy=c.height/hh;let n=0,x0=w,y0=hh,x1=-1,y1=-1;
  for(let y=0;y<=hh;y++)for(let x=0,s=-1;x<=w;x++){const e=x<w&&on(x,y)!==on(x,y-1);if(e&&s<0)s=x;if(!e&&s>=0){p.moveTo(s*sx,y*sy);p.lineTo(x*sx,y*sy);n++;s=-1}if(x<w&&y<hh&&on(x,y)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  for(let x=0;x<=w;x++)for(let y=0,s=-1;y<=hh;y++){const e=y<hh&&on(x,y)!==on(x-1,y);if(e&&s<0)s=y;if(!e&&s>=0){p.moveTo(x*sx,s*sy);p.lineTo(x*sx,y*sy);n++;s=-1}}
  if(x1<0)return null;return{c,path:p,n,b:{x:x0*sx,y:y0*sy,w:(x1-x0+1)*sx,h:(y1-y0+1)*sy}}}
function setSel(c,mode='new'){const d=D();if(opt.feather&&c&&mode!=='raw')c=gauss(c,opt.feather);if(c&&d.sel&&(mode==='add'||mode==='sub'||mode==='int')){const r=clone(d.sel.c),x=X(r);gco(x,mode==='add'?'source-over':mode==='sub'?'destination-out':'destination-in');x.drawImage(c,0,0);gco(x,'source-over');c=r}else if(mode==='sub')c=null;d.sel=c?mkSel(c):null;commit(c?'Sélection':'Désélection')}
const selFrom=path=>{const d=D().doc,c=mk(d.w,d.h),x=X(c);x.fillStyle='#fff';x.fill(path);return c};
const selMode=e=>e.shiftKey?'add':e.altKey?'sub':'new';
function flood(c,x,y,tol,contig){const w=c.width,hh=c.height;x|=0;y|=0;if(x<0||y<0||x>=w||y>=hh)return null;const d=X(c).getImageData(0,0,w,hh).data,i0=(y*w+x)*4,r=d[i0],g=d[i0+1],b=d[i0+2],a=d[i0+3],t=tol*1.02,o=mk(w,hh),id=X(o).createImageData(w,hh),q=new Uint32Array(id.data.buffer),ok=i=>{const k=i*4;if(a<8)return d[k+3]<=t;return Math.abs(d[k]-r)<=t&&Math.abs(d[k+1]-g)<=t&&Math.abs(d[k+2]-b)<=t&&Math.abs(d[k+3]-a)<=t};
  if(!contig){for(let i=0;i<q.length;i++)if(ok(i))q[i]=0xffffffff}
  else{const st=[y*w+x];while(st.length){let i=st.pop();if(q[i]||!ok(i))continue;const yy=i/w|0;let l=i,rr=i;while(l>yy*w&&!q[l-1]&&ok(l-1))l--;while(rr<yy*w+w-1&&!q[rr+1]&&ok(rr+1))rr++;for(let k=l;k<=rr;k++)q[k]=0xffffffff;for(const s of[-w,w]){const A=l+s,B=rr+s;if(A<0||B>=q.length)continue;let run=false;for(let k=A;k<=B;k++){const z=!q[k]&&ok(k);if(z&&!run)st.push(k);run=z}}}}
  X(o).putImageData(id,0,0);return o}

/* ── transformations ── */
const xform=(ls,ids,M)=>ids.reduce((a,id)=>mapNode(a,id,n=>applyD(n,M)),ls);
function snapMove(b,ids){const d=D(),t=6/d.view.z,cx=[0,d.doc.w/2,d.doc.w],cy=[0,d.doc.h/2,d.doc.h];walk(d.doc.layers,(n,dep)=>{if(dep>1||!n.visible||n.type==='adjust'||ids.includes(n.id))return;const q=docBox(n);if(q&&q.w<d.doc.w*1.5){cx.push(q.x,q.x+q.w/2,q.x+q.w);cy.push(q.y,q.y+q.h/2,q.y+q.h)}});
  const best=(v,c)=>{let r=null;for(const a of v)for(const z of c){const e=z-a;if(Math.abs(e)<t&&(!r||Math.abs(e)<Math.abs(r.e)))r={e,z}}return r};const sx=best([b.x,b.x+b.w/2,b.x+b.w],cx),sy=best([b.y,b.y+b.h/2,b.y+b.h],cy);guides=[];if(sx)guides.push({x:sx.z});if(sy)guides.push({y:sy.z});return[sx?.e||0,sy?.e||0]}
function hitTest(p){const d=D();const t=ls=>{for(let i=ls.length-1;i>=0;i--){const n=ls[i];if(!n.visible||n.type==='adjust')continue;if(n.children){const r=t(n.children);if(r)return r;continue}const q=at(inv(n.m),...p),b=localBox(n);if(!b||q[0]<b.x||q[1]<b.y||q[0]>b.x+b.w||q[1]>b.y+b.h)continue;
    const g=pix(n);if(g){const r=g.m===I?q:at(inv(g.m),...q);if(r[0]<0||r[1]<0||r[0]>=g.canvas.width||r[1]>=g.canvas.height)continue;const c=mk(1,1),x=X(c);x.drawImage(g.canvas,-Math.floor(r[0]),-Math.floor(r[1]));if(x.getImageData(0,0,1,1).data[3]<12)continue}
    else if(n.type==='shape'&&(n.fillc||n.grad)&&!mx.isPointInPath(shapePath(n),...q,n.rule||'nonzero'))continue;return n}return null};return t(d.doc.layers)}
/* texte sous le pointeur, même s'il est couvert par d'autres calques */
function hitText(p){const t=ls=>{for(let i=ls.length-1;i>=0;i--){const n=ls[i];if(!n.visible)continue;if(n.children){const r=t(n.children);if(r)return r;continue}if(n.type!=='text'||n.locked)continue;const q=at(inv(n.m),...p),b=localBox(n),k=4/D().view.z/scaleOf(n.m);if(b&&q[0]>=b.x-k&&q[1]>=b.y-k&&q[0]<=b.x+b.w+k&&q[1]<=b.y+b.h+k)return n}return null};return t(D().doc.layers)}
const onlyUnlocked=()=>{if(acts().some(n=>n.locked)){toast('Ce calque est verrouillé. Clique sur le cadenas pour le libérer.');return false}return true};

/* ── peinture ── */
function tip(size,hard,color){const r=Math.max(.5,size/2),c=mk(Math.ceil(size)+2,Math.ceil(size)+2),x=X(c),m=c.width/2;if(hard>=99){x.fillStyle=color;x.beginPath();x.arc(m,m,r,0,7);x.fill()}else{const g=x.createRadialGradient(m,m,0,m,m,r),[R,G,B]=rgb(color),H=hard/100;g.addColorStop(0,color);g.addColorStop(H,color);for(let i=1;i<=8;i++){const t=i/8;g.addColorStop(H+(1-H)*t,`rgba(${R},${G},${B},${(Math.cos(t*Math.PI)+1)/2})`)}x.fillStyle=g;x.fillRect(0,0,c.width,c.height)}return c}
/* calque pixel prêt à peindre : canvas aligné sur le document */
function paintable(n,doc){const b=isShift(n.m)?{x:n.m[4],y:n.m[5],w:n.canvas.width,h:n.canvas.height}:docBox(n)||{x:0,y:0,w:1,h:1},u=union(b,{x:0,y:0,w:doc.w,h:doc.h}),x=Math.floor(u.x),y=Math.floor(u.y),c=mk(Math.ceil(u.x+u.w)-x,Math.ceil(u.y+u.h)-y),g=X(c);g.imageSmoothingQuality='high';g.setTransform(...mul(T(-x,-y),n.m));g.drawImage(n.canvas,0,0);return{...n,canvas:c,m:T(x,y)}}
function target(label='Calque de peinture'){const d=D(),n=act();if(d.maskEdit&&n?.mask)return n;if(n&&n.locked){toast('Ce calque est verrouillé.');return null}if(n?.type==='raster'){return n}
  if(opt.tool==='eraser'||opt.tool==='heal'){toast(n?.type==='smart'?'Ceci est un objet dynamique. Modifie son contenu, ou pixellise-le.':'Cet outil travaille sur un calque de pixels.',7000,n?.type==='smart'?{l:'Modifier le contenu',f:openSmart}:n&&n.type!=='adjust'?{l:'Pixelliser',f:OP.rasterize}:null);return null}
  const r=base('raster',label,{canvas:mk(d.doc.w,d.doc.h)});insert(r,d.active.at(-1));return r}
function startStroke(p,e){const d=D(),o=opt[opt.tool],n=target();if(!n)return null;const W=d.doc.w,H=d.doc.h,mask=d.maskEdit&&n.mask;let node,b0,off;
  if(mask){b0=clone(maskBuf({...n.mask,off:false},1,W,H));off=[0,0]}else{node=paintable(n,d.doc);b0=node.canvas;off=[node.m[4],node.m[5]]}
  const work_=clone(b0),acc=mk(b0.width,b0.height),ax=X(acc),mode=mask?(opt.tool==='eraser'?'mask0':'mask'):opt.tool==='brush'?'paint':opt.tool==='eraser'?'erase':o.mode;let src=null;
  if(mode==='clone'){if(!d.src){toast('Alt + clic (ou Option) d\'abord, pour choisir la zone à copier.');return null}if(!d.srcOff||!opt.aligned)d.srcOff=[p[0]-d.src[0],p[1]-d.src[1]];src=mk(b0.width,b0.height);X(src).drawImage(b0,d.srcOff[0],d.srcOff[1])}
  else if(mode==='dodge')src=px(b0,q=>{for(let i=0;i<q.length;i+=4)for(let k=0;k<3;k++)q[i+k]+=(255-q[i+k])*.45+q[i+k]*.1});
  else if(mode==='burn')src=px(b0,q=>{for(let i=0;i<q.length;i+=4)for(let k=0;k<3;k++)q[i+k]*=.5});
  else if(mode==='soft')src=gauss(b0,6);else if(mode==='crisp')src=FILTERS.sharp.f(b0,{a:150,r:2});
  const stamp=tip(o.size,o.hard,'#ffffff'),sp=Math.max(.6,o.size*(o.hard>90?.06:.1)),lumv=lum(...rgb(opt.fg))/255;let last=null,left=0,bb=null;
  const dab=(x,y,pr)=>{const k=pr<1?.25+.75*pr:1,s=stamp.width*k;ax.globalAlpha=o.flow/100*(o.hard<50?.6:1);ax.drawImage(stamp,x-off[0]-s/2,y-off[1]-s/2,s,s);bb=union(bb,{x:x-off[0]-s/2-1,y:y-off[1]-s/2-1,w:s+2,h:s+2})};
  const line=(q,pr)=>{if(!last){dab(q[0],q[1],pr);last=q;return}const dx=q[0]-last[0],dy=q[1]-last[1],L=Math.hypot(dx,dy);let t=sp-left;while(t<=L){dab(last[0]+dx*t/L,last[1]+dy*t/L,pr);t+=sp}left=L-(t-sp);last=q};
  const show=()=>{if(!bb)return;const x=X(work_),q={x:Math.max(0,Math.floor(bb.x)),y:Math.max(0,Math.floor(bb.y))};q.w=Math.min(work_.width,Math.ceil(bb.x+bb.w))-q.x;q.h=Math.min(work_.height,Math.ceil(bb.y+bb.h))-q.y;if(q.w<1||q.h<1)return;
    const t=mk(q.w,q.h),y=X(t);y.drawImage(acc,-q.x,-q.y);if(d.sel){gco(y,'destination-in');y.drawImage(d.sel.c,off[0]-q.x,off[1]-q.y)}
    if(mode==='mend'){gco(y,'source-in');y.fillStyle='#e23b6d';y.fillRect(0,0,q.w,q.h)}
    if(mode==='paint'){gco(y,'source-in');y.fillStyle=opt.fg;y.fillRect(0,0,q.w,q.h)}else if(src){gco(y,'source-in');y.drawImage(src,-q.x,-q.y)}
    x.save();x.beginPath();x.rect(q.x,q.y,q.w,q.h);x.clip();x.clearRect(q.x,q.y,q.w,q.h);x.drawImage(b0,0,0);const A=o.op/100;
    if(mode==='erase')gco(x,'destination-out',A),x.drawImage(t,q.x,q.y);
    else if(mode==='mask'||mode==='mask0'){gco(x,'destination-out',A);x.drawImage(t,q.x,q.y);if(mode==='mask'&&lumv>0){gco(x,'lighter',A*lumv);x.drawImage(t,q.x,q.y)}}
    else{gco(x,mode==='paint'||mode==='clone'?'source-over':'source-atop',mode==='mend'?.55:A);x.drawImage(t,q.x,q.y)}
    x.restore();setLayers(mapNode(d.doc.layers,n.id,k=>mask?{...k,mask:{...k.mask,canvas:work_,m:I}}:{...k,canvas:work_,m:T(...off)}))};
  line(p,e.pressure&&e.pointerType==='pen'?e.pressure:1);show();
  const fixUp=()=>{if(mode!=='mend'||!bb)return;const t=mk(acc.width,acc.height),y=X(t);y.drawImage(acc,0,0);if(d.sel){gco(y,'destination-in');y.drawImage(d.sel.c,off[0],off[1])}setLayers(mapNode(d.doc.layers,n.id,k=>({...k,canvas:mend(b0,t,bb),m:T(...off)})))};
  return{move(q,ev){line(q,ev.pressure&&ev.pointerType==='pen'?ev.pressure:1)},show,up(){show();fixUp();commit(mask?'Peinture sur masque':{paint:'Pinceau',erase:'Gomme',clone:'Tampon',dodge:'Éclaircir',burn:'Assombrir',soft:'Flou local',crisp:'Netteté locale',mend:'Correcteur'}[mode])}}}
/* dépose un canvas (taille document) sur le calque actif ou son masque */
function deposit(c,label,maskLum){const d=D(),n=target(label);if(!n)return;if(d.sel){const x=X(c);gco(x,'destination-in');x.drawImage(d.sel.c,0,0);gco(x,'source-over')}
  if(d.maskEdit&&n.mask){const b=clone(maskBuf({...n.mask,off:false},1,d.doc.w,d.doc.h)),x=X(b),sh=d.sel?d.sel.c:null,g=c.getContext('2d').getImageData(0,0,c.width,c.height),q=g.data;for(let i=0;i<q.length;i+=4){q[i+3]=q[i+3]*lum(q[i],q[i+1],q[i+2])/255;q[i]=q[i+1]=q[i+2]=255}const z=mk(c.width,c.height);X(z).putImageData(g,0,0);if(maskLum){gco(x,'destination-out');x.drawImage(maskLum,0,0)}else if(sh){gco(x,'destination-out');x.drawImage(sh,0,0)}else x.clearRect(0,0,b.width,b.height);gco(x,'lighter');x.drawImage(z,0,0);patch(n.id,k=>({mask:{...k.mask,canvas:b,m:I}}));return}
  const p=paintable(find(d.doc.layers,n.id),d.doc);X(p.canvas).setTransform(1,0,0,1,0,0);X(p.canvas).drawImage(c,-p.m[4],-p.m[5]);patch(n.id,{canvas:p.canvas,m:p.m})}
