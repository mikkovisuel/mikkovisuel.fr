/* ───────── Moteur : matrices, calques, composition ───────── */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const X=c=>c.getContext('2d');
const clone=c=>{const r=mk(c.width,c.height);X(r).drawImage(c,0,0);return r};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const uid=()=>Math.random().toString(36).slice(2,10);
const I=[1,0,0,1,0,0];
const mul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
const inv=m=>{const d=m[0]*m[3]-m[1]*m[2]||1e-9;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]};
const at=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const T=(x,y)=>[1,0,0,1,x,y],SC=(x,y=x)=>[x,0,0,y,0,0],RO=a=>[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0];
const around=(M,x,y)=>mul(T(x,y),mul(M,T(-x,-y)));
const isShift=m=>Math.abs(m[0]-1)<1e-6&&Math.abs(m[3]-1)<1e-6&&Math.abs(m[1])<1e-6&&Math.abs(m[2])<1e-6;
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};

/* réserve de canvas temporaires */
const pool=[];
const buf=(w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
  const i=pool.findIndex(c=>c.width===w&&c.height===h);
  if(i>=0){const c=pool.splice(i,1)[0],x=X(c);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.shadowColor='transparent';x.shadowBlur=0;x.filter&&(x.filter='none');x.clearRect(0,0,w,h);return c}
  return mk(w,h)};
const free=(...cs)=>{for(const c of cs)if(c&&pool.length<14)pool.push(c)};
const gco=(x,op,a=1)=>{x.globalCompositeOperation=op;x.globalAlpha=a};

/* modes de fusion */
const BLENDS=[['normal','Normal'],null,
 ['darken','Obscurcir'],['multiply','Produit'],['color burn','Densité couleur +'],['linear burn','Densité linéaire +'],['darker color','Couleur plus foncée'],null,
 ['lighten','Éclaircir'],['screen','Superposition'],['color dodge','Densité couleur −'],['linear dodge','Densité linéaire − (ajout)'],['lighter color','Couleur plus claire'],null,
 ['overlay','Incrustation'],['soft light','Lumière tamisée'],['hard light','Lumière crue'],['vivid light','Lumière vive'],['linear light','Lumière linéaire'],['pin light','Lumière ponctuelle'],['hard mix','Mélange maximal'],null,
 ['difference','Différence'],['exclusion','Exclusion'],['subtract','Soustraction'],['divide','Division'],null,
 ['hue','Teinte'],['saturation','Saturation'],['color','Couleur'],['luminosity','Luminosité']];
const GCO={normal:'source-over',darken:'darken',multiply:'multiply','color burn':'color-burn',lighten:'lighten',screen:'screen','color dodge':'color-dodge','linear dodge':'lighter',overlay:'overlay','soft light':'soft-light','hard light':'hard-light',difference:'difference',exclusion:'exclusion',hue:'hue',saturation:'saturation',color:'color',luminosity:'luminosity'};
const PIX={
 'linear burn':(b,s)=>b+s-255,
 'vivid light':(b,s)=>s<128?(s===0?0:255-(255-b)*255/(2*s)):(s===255?255:b*255/(2*(255-s))),
 'linear light':(b,s)=>b+2*s-255,
 'pin light':(b,s)=>s<128?Math.min(b,2*s):Math.max(b,2*s-255),
 'hard mix':(b,s)=>b+s>=255?255:0,
 subtract:(b,s)=>b-s,
 divide:(b,s)=>s===0?255:b*255/s,'darker color':1,'lighter color':1};
function blit(t,src,blend,alpha){
  const f=PIX[blend],wh=blend==='darker color'?-1:blend==='lighter color'?1:0;const x=X(t);x.setTransform(1,0,0,1,0,0);
  if(!f){gco(x,GCO[blend]||'source-over',alpha);x.drawImage(src,0,0);gco(x,'source-over');return}
  const w=t.width,h=t.height,A=x.getImageData(0,0,w,h),B=X(src).getImageData(0,0,w,h),a=A.data,b=B.data;
  for(let i=0;i<a.length;i+=4){const as=b[i+3]/255*alpha;if(!as)continue;const top=wh&&(lum(b[i],b[i+1],b[i+2])-lum(a[i],a[i+1],a[i+2]))*wh>=0;const ab=a[i+3]/255,ao=as+ab*(1-as);
    for(let k=0;k<3;k++){const cb=a[i+k],cs=b[i+k],m=!ab?cs:wh?(top?cs:cb):clamp(f(cb,cs),0,255);
      a[i+k]=((1-as)*ab*cb+as*((1-ab)*cs+ab*m))/ao}
    a[i+3]=ao*255}
  x.putImageData(A,0,0)}

/* arbre de calques immuable */
const find=(ls,id)=>{for(const n of ls){if(n.id===id)return n;if(n.children){const r=find(n.children,id);if(r)return r}}return null};
const pathTo=(ls,id)=>{for(const n of ls){if(n.id===id)return[n];if(n.children){const r=pathTo(n.children,id);if(r)return[n,...r]}}return null};
const mapNode=(ls,id,fn)=>{let hit=false;const out=ls.flatMap(n=>{
  if(n.id===id){hit=true;const r=fn(n);return r==null?[]:Array.isArray(r)?r:[r]}
  if(n.children){const c=mapNode(n.children,id,fn);if(c!==n.children){hit=true;return[{...n,children:c}]}}return[n]});return hit?out:ls};
const walk=(ls,fn,d=0,p=null)=>{for(const n of ls){fn(n,d,p);if(n.children)walk(n.children,fn,d+1,n)}};
const siblings=(ls,id)=>{if(ls.some(n=>n.id===id))return ls;for(const n of ls)if(n.children){const r=siblings(n.children,id);if(r)return r}return null};
const base=(type,name,o)=>({id:uid(),type,name,visible:true,opacity:1,fill:1,blend:type==='group'?'pass through':'normal',clip:false,locked:false,color:null,mask:null,fx:{},m:I,...o});
const reid=n=>({...n,id:uid(),children:n.children?.map(reid)});

/* limites opaques d'un canvas */
const _ab=new WeakMap();
function alphaBounds(c){let r=_ab.get(c);if(r!==undefined)return r;
  const w=c.width,h=c.height,d=new Uint32Array(X(c).getImageData(0,0,w,h).data.buffer);let t=-1,b=-1,l=w,rr=-1;
  for(let y=0;y<h;y++){const o=y*w;let a=-1,z=-1;for(let i=0;i<w;i++)if(d[o+i]>>>24){a=i;break}
    if(a<0)continue;for(let i=w-1;i>=a;i--)if(d[o+i]>>>24){z=i;break}
    if(t<0)t=y;b=y;if(a<l)l=a;if(z>rr)rr=z}
  r=t<0?null:{x:l,y:t,w:rr-l+1,h:b-t+1};_ab.set(c,r);return r}

/* texte */
const mx=X(mk(4,4));
const SERIF=/Playfair|Bodoni|Abril|Serif|Garamond|Vidaloka/;
const fontStr=n=>`${n.italic?'italic ':''}${n.weight||400} ${n.size}px "${n.font}", ${SERIF.test(n.font)?'serif':'sans-serif'}`;
const hasLS='letterSpacing' in mx;
function setFont(x,n){x.font=fontStr(n);x.textBaseline='alphabetic';x.textAlign='left';if(hasLS)x.letterSpacing=(n.track||0)/1000*n.size+'px'}
/* styles par portion : n.runs = [{n: nombre de caractères, ...différences}] */
const RK=['font','weight','italic','size','fillc','track','caps','hs','vs','bl','ul','st','lead'];
const runStyle=(n,r)=>r?{...n,...r}:n;
const unroll=n=>{const a=[];for(const r of n.runs||[]){const{n:k,...o}=r;for(let i=0;i<k;i++)a.push(o)}while(a.length<n.text.length)a.push(a.at(-1)||{});a.length=n.text.length;return a};
const roll=a=>{const o=[];let k='';for(const s of a){const q=JSON.stringify(s);if(o.length&&q===k)o.at(-1).n++;else{o.push({n:1,...s});k=q}}return o.length>1||o[0]&&Object.keys(o[0]).length>1?o:null};
/* change le texte en gardant les styles des caractères conservés */
function retext(n,t){if(!n.runs)return{...n,text:t};const a=unroll(n),o=n.text;let p=0;while(p<o.length&&p<t.length&&o[p]===t[p])p++;let q=0;while(q<o.length-p&&q<t.length-p&&o[o.length-1-q]===t[t.length-1-q])q++;
  const st=a[p-1]||a[p]||{};a.splice(p,o.length-p-q,...Array(t.length-p-q).fill(st));return{...n,text:t,runs:roll(a)}}
/* applique un style à une portion, ou à tout le texte */
function restyle(n,p,r){if(r&&r[1]>r[0]&&!(r[0]===0&&r[1]>=n.text.length)){const a=unroll(n);for(let i=r[0];i<r[1]&&i<a.length;i++)a[i]={...a[i],...p};return{...n,runs:roll(a)}}
  const ks=Object.keys(p);return{...n,...p,runs:n.runs?roll(unroll(n).map(q=>Object.fromEntries(Object.entries(q).filter(([k])=>!ks.includes(k))))):null}}
function measure(n,t){const ls=(n.track||0)/1000*n.size;let w=mx.measureText(t).width;if(!hasLS)w+=ls*t.length;return Math.max(0,w)*(n.hs||1)}
const _tl=new WeakMap();let fontEpoch=0;
function layout(n){const k=_tl.get(n);if(k&&k.e===fontEpoch)return k;
  const st=n.runs?unroll(n):null,cap=(t,q)=>q.caps?t.toLocaleUpperCase('fr'):t,lines=[];
  const met=new Map(),M=q=>{const f=fontStr(q);let r=met.get(f);if(!r){setFont(mx,q);const m=mx.measureText('Hg');r={A:m.fontBoundingBoxAscent??q.size*.9,D:m.fontBoundingBoxDescent??q.size*.25};met.set(f,r)}return r};
  /* découpe en segments de style constant */
  const segs=(a,b)=>{const o=[];let i=a;while(i<b){let j=i+1;if(st){const z=st[i];while(j<b&&st[j]===z)j++}else j=b;const q=runStyle(n,st&&st[i]);setFont(mx,q);const t=cap(n.text.slice(i,j),q);o.push({t,q,w:measure(q,t)});i=j}if(!o.length){const q=runStyle(n,st&&(st[a]||st[a-1]));o.push({t:'',q,w:0})}return o};
  const sum=o=>{let w=0;for(const g of o)w+=g.w;const l=o.at(-1);return Math.max(0,w-(l.t?(l.q.track||0)/1000*l.q.size*(l.q.hs||1):0))};
  let p=0;for(const para of n.text.split('\n')){if(!n.boxW){lines.push(segs(p,p+para.length))}
    else{let a=p,b=p;for(const w of para.split(/(?<=\s)/)){const e=b+w.length,trim=b+w.trimEnd().length;if(b>a&&sum(segs(a,trim))>n.boxW){lines.push(segs(a,a+n.text.slice(a,b).trimEnd().length));a=b}b=e}lines.push(segs(a,b))}p+=para.length+1}
  const ws=lines.map(sum),w=n.boxW||Math.max(4,...ws),x0=n.boxW?0:n.align==='center'?-w/2:n.align==='right'?-w:0,out=[];let y=0,base0=0,h=0;
  lines.forEach((sg,i)=>{let L=0,big=sg[0].q;for(const g of sg){const l=g.q.lead*g.q.size;if(l>L)L=l;if(g.q.size>big.size)big=g.q}const{A,D}=M(big),b=(L-(A+D))/2+A;if(!i){y=b;base0=b;h=L}else{y+=L;h=y+L-b}
    let x=x0+(n.align==='center'?(w-ws[i])/2:n.align==='right'?w-ws[i]:0);for(const g of sg){out.push({t:g.t,q:g.q,w:g.w,x,y});x+=g.w}});
  const r={e:fontEpoch,lines:out,x:x0,y:0,w,h,base:base0};_tl.set(n,r);return r}
function drawText(x,n){const l=layout(n);for(const s of l.lines){const q=s.q;if(!s.t)continue;setFont(x,q);x.fillStyle=q.fillc;const y=s.y-(q.bl||0),sc=(q.hs||1)!==1||(q.vs||1)!==1;if(sc){x.save();x.translate(s.x,y);x.scale(q.hs||1,q.vs||1)}const X0=sc?0:s.x,Y0=sc?0:y;
    if(hasLS||!q.track)x.fillText(s.t,X0,Y0);else{let p=X0;for(const ch of s.t){x.fillText(ch,p,Y0);p+=x.measureText(ch).width+q.track/1000*q.size}}
    if(sc)x.restore();const ln=(d)=>x.fillRect(s.x,y+d*q.size,s.w,Math.max(1,q.size*.055));if(q.ul)ln(.11);if(q.st)ln(-.3)}}

/* formes */
const subs=n=>{const o=[];for(const q of n.nodes){if(!o.length||q.s)o.push({k:[],closed:q.s?!q.o:n.closed});o.at(-1).k.push(q)}return o};
function shapePath(n){const p=new Path2D(),{w,h}=n;
  if(n.kind==='ellipse')p.ellipse(w/2,h/2,w/2,h/2,0,0,7);
  else if(n.kind==='poly'||n.kind==='star'){const k=n.pts||5,N=n.kind==='star'?k*2:k;for(let i=0;i<N;i++){const r=n.kind==='star'&&i%2?(n.inner??.45):1,a=-Math.PI/2+i*2*Math.PI/N;p[i?'lineTo':'moveTo'](w/2+Math.cos(a)*r*w/2,h/2+Math.sin(a)*r*h/2)}p.closePath()}
  else if(n.kind==='path'){for(const{k,closed}of subs(n)){k.forEach((q,i)=>{if(!i)return p.moveTo(q.x*w,q.y*h);const a=k[i-1];p.bezierCurveTo(a.ox*w,a.oy*h,q.ix*w,q.iy*h,q.x*w,q.y*h)});if(closed&&k.length>1){const a=k.at(-1),q=k[0];p.bezierCurveTo(a.ox*w,a.oy*h,q.ix*w,q.iy*h,q.x*w,q.y*h);p.closePath()}}}
  else{const r=Math.min(n.radius||0,w/2,h/2);if(r&&p.roundRect)p.roundRect(0,0,w,h,r);else p.rect(0,0,w,h)}
  return p}
function drawShape(x,n){const p=shapePath(n),R=n.rule||'nonzero';if(n.grad){x.save();x.clip(p,R);gradFill(x,n.w,n.h,n.grad,{x:0,y:0,w:n.w,h:n.h});x.restore()}else if(n.fillc){x.fillStyle=n.fillc;x.fill(p,R)}
  if(n.strokec&&n.strokeW){x.save();x.strokeStyle=n.strokec;x.lineJoin=n.join||'miter';x.lineCap=n.cap||'butt';if(n.dash?.length)x.setLineDash(n.dash.map(d=>d*n.strokeW));
    if(n.spos==='inside'){x.clip(p,R);x.lineWidth=n.strokeW*2}else if(n.spos==='outside'){const z=new Path2D();z.rect(-1e5,-1e5,2e5,2e5);z.addPath(p);x.clip(z,'evenodd');x.lineWidth=n.strokeW*2}else x.lineWidth=n.strokeW;x.stroke(p);x.restore()}}

/* ── objets dynamiques : contenu source + déformation + filtres, le tout modifiable ── */
const scaleOf=m=>Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
const homog=Q=>{const[p0,p1,p2,p3]=Q,sx=p0[0]-p1[0]+p2[0]-p3[0],sy=p0[1]-p1[1]+p2[1]-p3[1],dx1=p1[0]-p2[0],dx2=p3[0]-p2[0],dy1=p1[1]-p2[1],dy2=p3[1]-p2[1],de=dx1*dy2-dx2*dy1||1e-9,g=(sx*dy2-dx2*sy)/de,k=(dx1*sy-sx*dy1)/de,a=p1[0]-p0[0]+g*p1[0],b=p3[0]-p0[0]+k*p3[0],d=p1[1]-p0[1]+g*p1[1],e=p3[1]-p0[1]+k*p3[1];return(u,v)=>{const w=g*u+k*v+1;return[(a*u+b*v+p0[0])/w,(d*u+e*v+p0[1])/w]}};
const bez=t=>{const s=1-t;return[s*s*s,3*s*s*t,3*s*t*t,t*t*t]};
/* fonction (u,v) → position en pixels de la source */
function bendFn(n){const w=n.src.w,h=n.src.h,b=n.bend||{},q=b.quad&&homog(b.quad);return(u,v)=>{let x=u*w,y=v*h;if(b.mesh){const U=bez(u),V=bez(v);x=y=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=U[i]*V[j],p=b.mesh[j*4+i];x+=k*p[0];y+=k*p[1]}}return q?q(x/w,y/h):[x,y]}}
const _sm=new WeakMap();
/* image prête à dessiner : { canvas, m } avec m = pixels de l'image → pixels de la source */
function smartImg(n){const c=n.src.canvas,fs=(n.sf||[]).filter(f=>f.on);
  if(n.frozen&&(!c||(!n.dirty&&scaleOf(n.m)<=n.frozen.k*1.08)))return n.frozen;
  if(!c)return{canvas:mk(1,1),m:I};const own=c.width/n.src.w;if(!fs.length&&!n.bend)return{canvas:c,m:SC(1/own)};
  let box=_sm.get(c);if(!box)_sm.set(c,box=new Map());const sc=clamp(scaleOf(n.m),.02,Math.max(1,own)*2),key=JSON.stringify([n.bend||0,fs,fs.length?sc.toFixed(3):0]);if(box.has(key))return box.get(key);
  let r={canvas:c,m:SC(1/own)};
  if(n.bend){const P=bendFn(n),W=warpGrid(c,(u,v)=>{const p=P(u,v);return[p[0]*own,p[1]*own]});r={canvas:W.canvas,m:mul(SC(1/own),mul(T(W.x,W.y),SC(1/W.k)))}}
  if(fs.length){const k=sc*(r.m[0]),a=mk(r.canvas.width*k,r.canvas.height*k),x=X(a);x.imageSmoothingQuality='high';x.drawImage(r.canvas,0,0,a.width,a.height);let z=a,px0=0;for(const f of fs){const F=FILTERS[f.k];if(!F)continue;let pad=F.pad&&!solidEdge(z)?Math.min(600,Math.ceil(F.pad(f.p))):0;if(pad){const q=mk(z.width+pad*2,z.height+pad*2);X(q).drawImage(z,pad,pad);z=q;px0+=pad}z=F.f(z,f.p)}
    r={canvas:z,m:mul(r.m,mul(SC(1/k),T(-px0,-px0)))}}
  if(box.size>5)box.delete(box.keys().next().value);box.set(key,r);return r}
/* pixels d'un calque, quel que soit son type (null pour texte vivant et formes) */
const pix=n=>n.type==='raster'?{canvas:n.canvas,m:I}:n.type==='smart'?smartImg(n):n.frozen||null;

/* géométrie des calques */
function localBox(n){
  const g=pix(n);if(g){const b=alphaBounds(g.canvas);return b&&(g.m===I?b:boxOf(g.m,b))}
  if(n.type==='text')return layout(n);
  if(n.type==='shape')return{x:0,y:0,w:n.w,h:n.h};return null}
function boxOf(m,b){const p=[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].map(q=>at(m,...q)),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  const x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}}
const union=(a,b)=>!a?b:!b?a:{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.max(a.x+a.w,b.x+b.w)-Math.min(a.x,b.x),h:Math.max(a.y+a.h,b.y+b.h)-Math.min(a.y,b.y)};
function docBox(n){if(n.type==='group')return n.children.reduce((r,c)=>union(r,docBox(c)),null);const b=localBox(n);return b&&boxOf(n.m,b)}
/* réabsorbe l'échelle dans la taille du texte ou de la forme */
function normal(n){const m=n.m,sx=Math.hypot(m[0],m[1]),sy=Math.hypot(m[2],m[3]);
  if(Math.abs(m[0]*m[2]+m[1]*m[3])>1e-4*sx*sy||m[0]*m[3]-m[1]*m[2]<=0)return n;
  if(n.type==='shape'&&(Math.abs(sx-1)>1e-9||Math.abs(sy-1)>1e-9))return{...n,w:n.w*sx,h:n.h*sy,m:[m[0]/sx,m[1]/sx,m[2]/sy,m[3]/sy,m[4],m[5]]};
  if(n.type==='text'&&Math.abs(sx-sy)<1e-3*sx&&Math.abs(sx-1)>1e-9)return{...n,size:n.size*sx,boxW:n.boxW?n.boxW*sx:0,runs:n.runs?n.runs.map(r=>({...r,...(r.size?{size:r.size*sx}:{}),...(r.bl?{bl:r.bl*sx}:{})})):n.runs,bl:(n.bl||0)*sx,frozen:n.frozen?{...n.frozen,m:mul(SC(sx),n.frozen.m)}:n.frozen,m:[m[0]/sx,m[1]/sx,m[2]/sx,m[3]/sx,m[4],m[5]]};
  return n}
function applyD(n,D){const r={...n,m:mul(D,n.m)};if(n.mask)r.mask={...n.mask,m:mul(D,n.mask.m)};if(n.children)r.children=n.children.map(c=>applyD(c,D));return normal(r)}

/* contenu d'un calque */
function drawContent(x,n,s){x.save();x.imageSmoothingQuality='high';x.setTransform(...mul(SC(s),n.m));
  const g=pix(n);if(g){if(g.m!==I)x.transform(...g.m);x.drawImage(g.canvas,0,0)}
  else if(n.type==='shape')drawShape(x,n);else if(n.type==='text')drawText(x,n);
  x.restore()}

const _mb=new WeakMap();
function maskBuf(k,s,w,h){if(!k||k.off)return null;const c=_mb.get(k);if(c&&c.s===s&&c.c.width===w&&c.c.height===h)return c.c;
  const r=mk(w,h),x=X(r);x.imageSmoothingQuality='high';if(k.outside){x.fillStyle='#fff';x.fillRect(0,0,w,h)}
  x.setTransform(...mul(SC(s),k.m));if(k.outside){gco(x,'destination-out');x.fillRect(0,0,k.canvas.width,k.canvas.height);gco(x,'source-over')}
  x.drawImage(k.canvas,0,0);_mb.set(k,{s,c:r});return r}

/* t = t·(1−a) + top·a, avec a = masque × opacité */
function lerp(t,top,mask,op){const x=X(t);x.setTransform(1,0,0,1,0,0);
  if(mask){const y=X(top);y.setTransform(1,0,0,1,0,0);gco(y,'destination-in');y.drawImage(mask,0,0);gco(y,'source-over')}
  gco(x,'destination-out',op);if(mask)x.drawImage(mask,0,0);else{x.fillStyle='#000';x.fillRect(0,0,t.width,t.height)}
  gco(x,'lighter',op);x.drawImage(top,0,0);gco(x,'source-over')}

function drawAdjust(t,n,s){const w=t.width,h=t.height,a=buf(w,h),x=X(a);x.drawImage(t,0,0);const d=x.getImageData(0,0,w,h);adjustFn(n.adj)(d.data);x.putImageData(d,0,0);
  const mk_=maskBuf(n.mask,s,w,h);
  if(n.blend==='normal')lerp(t,a,mk_,n.opacity);
  else{if(mk_){gco(x,'destination-in');x.drawImage(mk_,0,0);gco(x,'source-over')}blit(t,a,n.blend,n.opacity)}
  free(a)}

function silhouette(b,color){const c=buf(b.width,b.height),x=X(c);x.drawImage(b,0,0);gco(x,'source-in');x.fillStyle=color;x.fillRect(0,0,c.width,c.height);gco(x,'source-over');return c}
function dilate(sil,r){const c=buf(sil.width,sil.height),x=X(c);x.drawImage(sil,0,0);if(r<.3)return c;
  for(const k of r>6?[1,.66,.33]:r>2?[1,.5]:[1]){const R=r*k,N=clamp(Math.ceil(2*Math.PI*R/1.6),8,64);for(let i=0;i<N;i++){const a=i*2*Math.PI/N;x.drawImage(sil,Math.cos(a)*R,Math.sin(a)*R)}}
  return c}
function blurred(sil,color,r,dx,dy){const c=buf(sil.width,sil.height),x=X(c),O=sil.width*2+Math.abs(dx)+r*4;x.shadowColor=color;x.shadowBlur=r;x.shadowOffsetX=O+dx;x.shadowOffsetY=dy;x.drawImage(sil,-O,0);x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetX=x.shadowOffsetY=0;return c}
const gradStops=g=>g.stops||[{p:0,c:g.c1,a:g.a1??1},...(g.c3?[{p:.5,c:g.c3,a:((g.a1??1)+(g.a2??1))/2}]:[]),{p:1,c:g.c2,a:g.a2??1}];
function gradFill(x,w,h,g,box){const a=(g.angle??90)*Math.PI/180,cx=box.x+box.w/2,cy=box.y+box.h/2,L=(Math.abs(Math.cos(a))*box.w+Math.abs(Math.sin(a))*box.h)/2*(g.scale||1);
  const q=g.kind==='radial'?x.createRadialGradient(cx,cy,0,cx,cy,Math.max(box.w,box.h)/2*(g.scale||1)):x.createLinearGradient(cx-Math.cos(a)*L,cy+Math.sin(a)*L,cx+Math.cos(a)*L,cy-Math.sin(a)*L);
  for(const z of gradStops(g)){const[r,v,b]=rgb(z.c);q.addColorStop(clamp(z.p,0,1),`rgba(${r},${v},${b},${z.a})`)}x.fillStyle=q;x.fillRect(0,0,w,h)}
const onFx=n=>{for(const k in n.fx)if(n.fx[k]?.on)return true;return false};

/* écrête une pile de calques dans la transparence du calque de base */
function clipInto(b,draws){const w=b.width,h=b.height,o=buf(w,h),x=X(o);x.drawImage(b,0,0);
  for(let i=0;i<6;i++){const t=clone(o);x.drawImage(t,0,0)}
  for(const d of draws)d(o);gco(x,'destination-in');x.drawImage(b,0,0);gco(x,'source-over');return o}

const _iso=new WeakMap();
/* contenu isolé : pixels + masque (+ enfants pour un groupe) */
function iso(n,s,w,h){const c=_iso.get(n);if(c&&c.s===s&&c.c.width===w&&c.c.height===h&&c.e===fontEpoch)return c.c;
  const r=mk(w,h),x=X(r);if(n.type==='group')compose(r,n.children,s);else drawContent(x,n,s);
  const k=maskBuf(n.mask,s,w,h);if(k){x.setTransform(1,0,0,1,0,0);gco(x,'destination-in');x.drawImage(k,0,0);gco(x,'source-over')}
  if(n.type==='group'||n.mask||onFx(n))_iso.set(n,{s,c:r,e:fontEpoch});return r}

const _fx=new WeakMap();
function fxParts(n,b,s){const c=_fx.get(n);if(c&&c.s===s&&c.w===b.width&&c.h===b.height&&c.e===fontEpoch)return c;
  const w=b.width,h=b.height,f=n.fx,r={s,w,h,e:fontEpoch,under:[],over:[],body:b},cut=c=>{if(n.fill<1){const x=X(c);gco(x,'destination-out');x.drawImage(b,0,0);gco(x,'source-over')}return c};
  const keep=c=>{const k=clone(c);free(c);return k};
  if(f.shadow?.on){const q=f.shadow,a=q.angle*Math.PI/180,sil=silhouette(b,q.color),R=q.size*s,sp=(q.spread||0)/100,d=sp?dilate(sil,R*sp):sil,z=blurred(d,q.color,R*(1-sp),-Math.cos(a)*q.dist*s,Math.sin(a)*q.dist*s);r.under.push([keep(cut(z)),q.blend||'multiply',q.op]);free(sil);if(d!==sil)free(d)}
  if(f.glow?.on){const q=f.glow,sil=silhouette(b,q.color),R=q.size*s,sp=(q.spread||0)/100,d=sp?dilate(sil,R*sp):sil,z=blurred(d,q.color,R*(1-sp),0,0);r.under.push([keep(cut(z)),q.blend||'screen',q.op]);free(sil);if(d!==sil)free(d)}
  const ov=[],inner=(q,dx,dy)=>o=>{const iv=buf(w,h),x=X(iv);x.fillStyle=q.color;x.fillRect(0,0,w,h);gco(x,'destination-out');x.drawImage(b,0,0);gco(x,'source-over');
    const sp=(q.spread||0)/100,R=q.size*s,d=sp?dilate(iv,R*sp):iv,pad=Math.ceil(R*2+Math.hypot(dx,dy)+4),e=buf(w+pad*2,h+pad*2),y=X(e);y.fillStyle=q.color;y.fillRect(0,0,e.width,e.height);y.clearRect(pad,pad,w,h);y.drawImage(d,pad,pad);
    const z=blurred(e,q.color,R*(1-sp),dx,dy),c=buf(w,h);X(c).drawImage(z,-pad,-pad);blit(o,c,q.blend||'normal',q.op);free(iv,c);if(d!==iv)free(d)};
  if(f.ishadow?.on){const q=f.ishadow,a=q.angle*Math.PI/180;ov.push(inner(q,-Math.cos(a)*q.dist*s,Math.sin(a)*q.dist*s))}
  if(f.iglow?.on)ov.push(inner(f.iglow,0,0));
  if(f.grad?.on)ov.push(o=>{const c=buf(w,h);const bx=docBox(n)||{x:0,y:0,w:w/s,h:h/s};gradFill(X(c),w,h,f.grad,{x:bx.x*s,y:bx.y*s,w:bx.w*s,h:bx.h*s});blit(o,c,f.grad.blend||'normal',f.grad.op);free(c)});
  if(f.color?.on)ov.push(o=>{const c=buf(w,h),x=X(c);x.fillStyle=f.color.color;x.fillRect(0,0,w,h);blit(o,c,f.color.blend||'normal',f.color.op);free(c)});
  if(ov.length>1){const k=(f.ishadow?.on?1:0)+(f.iglow?.on?1:0);ov.push(...ov.splice(0,k))}
  if(ov.length)r.body=keep(clipInto(b,ov));
  if(f.stroke?.on){const q=f.stroke,W=q.size*s,sil=silhouette(b,q.color),out=q.pos==='inside'?0:q.pos==='center'?W/2:W,inn=q.pos==='outside'?0:q.pos==='center'?W/2:W;
    if(out)r.under.push([keep(cut(dilate(sil,out))),'normal',q.op]);
    if(inn){const iv=buf(w,h),x=X(iv);x.fillStyle=q.color;x.fillRect(0,0,w,h);gco(x,'destination-out');x.drawImage(b,0,0);gco(x,'source-over');const z=dilate(iv,inn),y=X(z);gco(y,'destination-in');y.drawImage(b,0,0);gco(y,'source-over');r.over.push([keep(z),'normal',q.op]);free(iv)}
    free(sil)}
  _fx.set(n,r);return r}

function drawUnit(t,n,clips,s){const w=t.width,h=t.height;
  if(n.type==='adjust'){drawAdjust(t,n,s);for(const c of clips)drawUnit(t,c,[],s);return}
  const fx=onFx(n);
  if(n.type==='group'&&n.blend==='pass through'&&!fx&&!clips.length){
    if(n.opacity===1&&!(n.mask&&!n.mask.off)){compose(t,n.children,s);return}
    const top=buf(w,h);X(top).drawImage(t,0,0);compose(top,n.children,s);lerp(t,top,maskBuf(n.mask,s,w,h),n.opacity);free(top);return}
  const blend=n.blend==='pass through'?'normal':n.blend;
  if(n.type!=='group'&&!n.mask&&!fx&&!clips.length&&!PIX[blend]){const x=X(t);x.save();gco(x,GCO[blend]||'source-over',n.opacity*n.fill);
    if(n.type==='raster'||n.type==='smart'||n.frozen||(n.type==='shape'&&!(n.strokec&&n.strokeW))||n.type==='text'&&!n.runs){drawContent(x,n,s);x.restore();return}x.restore()}
  let b=iso(n,s,w,h),tmp=null;
  const parts=fx?fxParts(n,b,s):null;if(parts)b=parts.body;
  if(clips.length)b=tmp=clipInto(b,clips.map(c=>o=>drawUnit(o,c,[],s)));
  if(parts)for(const[c,bl,op]of parts.under)blit(t,c,bl,op*n.opacity);
  blit(t,b,blend,n.opacity*n.fill);
  if(parts)for(const[c,bl,op]of parts.over)blit(t,c,bl,op*n.opacity);
  free(tmp)}

function compose(t,ls,s,from=0){for(let i=from;i<ls.length;){const n=ls[i];let j=i+1;while(j<ls.length&&ls[j].clip)j++;
  if(n.visible&&n.opacity>0)drawUnit(t,n,ls.slice(i+1,j).filter(c=>c.visible),s);i=j}}

/* rendu avec mémoire de la pile située sous le calque actif */
let pre={key:[],c:null,s:0};
function render(doc,s,hotId){const w=Math.max(1,Math.round(doc.w*s)),h=Math.max(1,Math.round(doc.h*s)),ls=doc.layers,out=buf(w,h);
  let k=0;if(hotId){k=ls.findIndex(n=>n.id===hotId||(n.children&&find(n.children,hotId)));while(k>0&&ls[k].clip)k--}
  if(k>0){const ok=pre.c&&pre.s===s&&pre.e===fontEpoch&&pre.c.width===w&&pre.c.height===h&&pre.key.length===k&&pre.key.every((n,i)=>n===ls[i]);
    if(!ok){const c=mk(w,h);compose(c,ls.slice(0,k),s);pre={key:ls.slice(0,k),c,s,e:fontEpoch}}
    X(out).drawImage(pre.c,0,0);compose(out,ls,s,k)}
  else compose(out,ls,s);
  return out}
const renderFull=(doc,bg)=>{const c=mk(doc.w,doc.h),x=X(c);const r=mk(doc.w,doc.h);compose(r,doc.layers,1);if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}x.drawImage(r,0,0);return c};

/* pixellise un calque dans l'espace du document */
function bake(n,doc,full){const s=1;let b=full?{x:0,y:0,w:doc.w,h:doc.h}:docBox(n);if(!b)b={x:0,y:0,w:1,h:1};
  let x0=Math.floor(Math.max(b.x,-doc.w)),y0=Math.floor(Math.max(b.y,-doc.h)),x1=Math.ceil(Math.min(b.x+b.w,doc.w*2)),y1=Math.ceil(Math.min(b.y+b.h,doc.h*2));
  if(!full&&(n.type==='text'||n.type==='shape'||n.type==='group')){const p=Math.ceil((n.strokeW||0)+(n.size||0)*.4);x0-=p;y0-=p;x1+=p;y1+=p}
  const c=mk(Math.max(1,x1-x0),Math.max(1,y1-y0));
  if(n.type==='group')compose(c,n.children.map(k=>applyD(k,T(-x0,-y0))),1);else drawContent(X(c),applyD({...n,mask:null},T(-x0,-y0)),1);
  return{canvas:c,x:x0,y:y0}}
const PICK=['id','name','visible','opacity','fill','blend','clip','locked','color','mask','fx'];
const toRaster=(n,doc)=>{const b=bake(n,doc);return base('raster',n.name,{...Object.fromEntries(PICK.map(k=>[k,n[k]])),blend:n.blend==='pass through'?'normal':n.blend,canvas:b.canvas,m:T(b.x,b.y)})};

/* ───────── Réglages ───────── */
const lum=(r,g,b)=>.299*r+.587*g+.114*b;
function spline(pts){const p=[...pts].sort((a,b)=>a[0]-b[0]),n=p.length,L=new Uint8ClampedArray(256);if(n<2){for(let i=0;i<256;i++)L[i]=n?p[0][1]:i;return L}
  const d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/Math.max(1e-6,p[i+1][0]-p[i][0]);m[0]=d[0];m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  let k=0;for(let x=0;x<256;x++){if(x<=p[0][0]){L[x]=p[0][1];continue}if(x>=p[n-1][0]){L[x]=p[n-1][1];continue}while(x>p[k+1][0])k++;
    const h=p[k+1][0]-p[k][0],t=(x-p[k][0])/h,a=t*t,b=a*t;L[x]=(2*b-3*a+1)*p[k][1]+(b-2*a+t)*h*m[k]+(3*a-2*b)*p[k+1][1]+(b-a)*h*m[k+1]}return L}
const lutOf=f=>{const L=new Uint8ClampedArray(256);for(let i=0;i<256;i++)L[i]=f(i);return L};
const LV=[0,255,1,0,255],lev=(v,[a,b,g,c,d])=>c+(d-c)*Math.pow(clamp((v-a)/Math.max(1,b-a),0,1),1/g);
const ADJ={
 bc:{n:'Luminosité / contraste',d:{b:0,c:0}},levels:{n:'Niveaux',d:{rgb:LV,r:LV,g:LV,b:LV}},
 curves:{n:'Courbes',d:{rgb:[[0,0],[255,255]],r:[[0,0],[255,255]],g:[[0,0],[255,255]],b:[[0,0],[255,255]]}},
 exposure:{n:'Exposition',d:{e:0,o:0,g:1}},hsl:{n:'Teinte / saturation',d:{h:0,s:0,l:0,col:false}},vib:{n:'Vibrance',d:{v:0,s:0}},
 bal:{n:'Balance des couleurs',d:{s:[0,0,0],m:[0,0,0],h:[0,0,0]}},bw:{n:'Noir et blanc',d:{k:[40,60,40,60,20,80],tint:false,tc:'#e6c9a8'}},
 photo:{n:'Filtre photo',d:{color:'#ec8a00',den:25}},gmap:{n:'Dégradé de couleurs',d:{stops:[{p:0,c:'#2a0a3c'},{p:.5,c:'#e0245e'},{p:1,c:'#ffe9b8'}]}},
 lut:{n:'Table de couleurs (LUT .cube)',d:{name:'',size:0,data:null,mix:100}},
 post:{n:'Postérisation',d:{n:5}},thr:{n:'Seuil',d:{t:128}},inv:{n:'Négatif',d:{}}};
function adjustFn({t,p}){
  const luts=(R,G,B)=>d=>{for(let i=0;i<d.length;i+=4){d[i]=R[d[i]];d[i+1]=G[d[i+1]];d[i+2]=B[d[i+2]]}};
  const one=f=>{const L=lutOf(f);return luts(L,L,L)};
  switch(t){
  case'bc':{const c=p.c*1.6,f=259*(c+255)/(255*(259-c)),b=p.b*1.1;return one(v=>f*(v-128)+128+b)}
  case'levels':return luts(...['r','g','b'].map(k=>lutOf(v=>lev(lev(v,p[k]),p.rgb))));
  case'curves':{const M=spline(p.rgb);return luts(...['r','g','b'].map(k=>{const S=spline(p[k]);return lutOf(v=>M[S[v]])}))}
  case'exposure':{const k=2**p.e;return one(v=>255*Math.pow(clamp(Math.pow(v/255,2.2)*k+p.o,0,9),1/2.2/p.g))}
  case'inv':return one(v=>255-v);
  case'post':{const n=Math.max(2,p.n);return one(v=>Math.round(v/255*(n-1))/(n-1)*255)}
  case'thr':return d=>{for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=lum(d[i],d[i+1],d[i+2])>=p.t?255:0};
  case'bal':{const S=v=>clamp(1-v/128,0,1)*.7,H=v=>clamp(v/128-1,0,1)*.7,M=v=>1-Math.abs(v/127.5-1)**2;
    return luts(...[0,1,2].map(i=>lutOf(v=>v+p.s[i]*S(v)+p.m[i]*M(v)*.8+p.h[i]*H(v))))}
  case'photo':{const c=rgb(p.color),k=p.den/100;return d=>{for(let i=0;i<d.length;i+=4){const l=lum(d[i],d[i+1],d[i+2]);let r=d[i]*(1-k+k*c[0]/255),g=d[i+1]*(1-k+k*c[1]/255),b=d[i+2]*(1-k+k*c[2]/255);const q=l-lum(r,g,b);d[i]=r+q;d[i+1]=g+q;d[i+2]=b+q}}}
  case'gmap':{const s=[...p.stops].sort((a,b)=>a.p-b.p),L=[0,1,2].map(k=>lutOf(v=>{const x=v/255;let i=0;while(i<s.length-1&&x>s[i+1].p)i++;const a=s[i],b=s[Math.min(i+1,s.length-1)],u=b.p===a.p?0:clamp((x-a.p)/(b.p-a.p),0,1);return rgb(a.c)[k]*(1-u)+rgb(b.c)[k]*u}));
    return d=>{for(let i=0;i<d.length;i+=4){const l=lum(d[i],d[i+1],d[i+2])|0;d[i]=L[0][l];d[i+1]=L[1][l];d[i+2]=L[2][l]}}}
  case'lut':{const N=p.size,L=p.data,k=p.mix/100;if(!L)return()=>{};return d=>{const q=(N-1)/255,N2=N*N;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]*q,g=d[i+1]*q,b=d[i+2]*q,r0=r|0,g0=g|0,b0=b|0,fr=r-r0,fg=g-g0,fb=b-b0,r1=r0<N-1?1:0,g1=g0<N-1?N:0,b1=b0<N-1?N2:0,o=r0+g0*N+b0*N2;
      for(let c=0;c<3;c++){const v=j=>L[j*3+c],a0=v(o)*(1-fr)+v(o+r1)*fr,a1=v(o+g1)*(1-fr)+v(o+g1+r1)*fr,c0=v(o+b1)*(1-fr)+v(o+b1+r1)*fr,c1=v(o+b1+g1)*(1-fr)+v(o+b1+g1+r1)*fr,z=(a0*(1-fg)+a1*fg)*(1-fb)+(c0*(1-fg)+c1*fg)*fb;d[i+c]=d[i+c]*(1-k)+z*255*k}}}}
  case'bw':{const k=p.k.map(v=>v/100),tc=rgb(p.tc);return d=>{for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],mn=Math.min(r,g,b),mxx=Math.max(r,g,b),md=r+g+b-mn-mxx;
      const pr=mxx===r?0:mxx===g?2:4,sc=mn===b?1:mn===r?3:5,v=clamp(mn+(md-mn)*k[sc]+(mxx-md)*k[pr],0,255);
      if(p.tint){const q=v/255;for(let c=0;c<3;c++)d[i+c]=q<.5?tc[c]*q*2:tc[c]+(255-tc[c])*(q*2-1)}else d[i]=d[i+1]=d[i+2]=v}}}
  case'vib':{const V=p.v/100,S=1+p.s/100;return d=>{for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],l=lum(r,g,b),sat=(Math.max(r,g,b)-Math.min(r,g,b))/255,k=S*(1+V*(1-sat)*(V>0?1.3:1));d[i]=l+(r-l)*k;d[i+1]=l+(g-l)*k;d[i+2]=l+(b-l)*k}}}
  case'hsl':{const H=p.h/360,S=p.s/100,L=p.l/100,hue=(a,b,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?a+(b-a)*6*t:t<.5?b:t<2/3?a+(b-a)*(2/3-t)*6:a};
    return d=>{for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,M=Math.max(r,g,b),m=Math.min(r,g,b);let l=(M+m)/2,h=0,s=0;
      if(M!==m){const c=M-m;s=l>.5?c/(2-M-m):c/(M+m);h=(M===r?(g-b)/c+(g<b?6:0):M===g?(b-r)/c+2:(r-g)/c+4)/6}
      if(p.col){h=((H%1)+1)%1;s=clamp(p.s/100,0,1);l=lum(r,g,b)}else{h=(h+H+2)%1;s=clamp(S>0?s*(1+S*2):s*(1+S),0,1)}
      l=L>0?l+(1-l)*L:l*(1+L);const q=l<.5?l*(1+s):l+s-l*s,o=2*l-q;d[i]=hue(o,q,h+1/3)*255;d[i+1]=hue(o,q,h)*255;d[i+2]=hue(o,q,h-1/3)*255}}}
  }return()=>{}}

/* ───────── Filtres ───────── */
function boxBlur(d,w,h,r){/* Float32 RGBA prémultiplié, 3 passes */const t=new Float32Array(d.length);
  const pass=(A,B,n,m,st,ss)=>{const k=1/(2*r+1);for(let y=0;y<m;y++)for(let c=0;c<4;c++){const o=y*ss+c;let a=A[o]*(r+1);for(let i=0;i<r;i++)a+=A[o+Math.min(i,n-1)*st];
      for(let i=0;i<n;i++){a+=A[o+Math.min(i+r,n-1)*st];if(i===0){/* */}B[o+i*st]=a*k;a-=A[o+Math.max(i-r,0)*st]}}};
  for(let i=0;i<3;i++){pass(d,t,w,h,4,w*4);pass(t,d,h,w,w*4,4)}return d}
function gauss(c,r){if(r<.3)return clone(c);const f=r>24?8:r>12?4:r>5?2:1,w=Math.max(1,Math.ceil(c.width/f)),h=Math.max(1,Math.ceil(c.height/f)),a=mk(w,h),x=X(a);
  let src=c;for(let k=2;k<f;k*=2){const q=mk(c.width/k,c.height/k);X(q).drawImage(src,0,0,q.width,q.height);src=q}x.drawImage(src,0,0,w,h);
  const id=x.getImageData(0,0,w,h),s=id.data,d=new Float32Array(s.length);for(let i=0;i<s.length;i+=4){const q=s[i+3]/255;d[i]=s[i]*q;d[i+1]=s[i+1]*q;d[i+2]=s[i+2]*q;d[i+3]=s[i+3]}
  boxBlur(d,w,h,Math.max(1,Math.round(r/f)));for(let i=0;i<s.length;i+=4){const q=d[i+3]/255||1;s[i]=d[i]/q;s[i+1]=d[i+1]/q;s[i+2]=d[i+2]/q;s[i+3]=d[i+3]}
  x.putImageData(id,0,0);const o=mk(c.width,c.height),y=X(o);y.imageSmoothingQuality='high';y.drawImage(a,0,0,c.width,c.height);return o}
const keepAlpha=(o,c)=>{const x=X(o);gco(x,'destination-in');x.drawImage(c,0,0);gco(x,'source-over');return o};
const px=(c,f)=>{const o=clone(c),x=X(o),d=x.getImageData(0,0,c.width,c.height);f(d.data,c.width,c.height);x.putImageData(d,0,0);return o};
/* déplace chaque pixel selon une fonction inverse, avec interpolation bilinéaire */
function remap(c,fn){const W=c.width,H=c.height,S=X(c).getImageData(0,0,W,H).data,o=mk(W,H),id=X(o).createImageData(W,H),d=id.data;
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const[u,v]=fn(x,y,W,H);if(u<0||v<0||u>W-1||v>H-1)continue;const a=u|0,b=v|0,fx=u-a,fy=v-b,j=(b*W+a)*4,r=a<W-1?4:0,n=b<H-1?W*4:0;
    const w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy,A=S[j+3]*w0+S[j+r+3]*w1+S[j+n+3]*w2+S[j+n+r+3]*w3;if(!A)continue;for(let k=0;k<3;k++)d[i+k]=(S[j+k]*S[j+3]*w0+S[j+r+k]*S[j+r+3]*w1+S[j+n+k]*S[j+n+3]*w2+S[j+n+r+k]*S[j+n+r+3]*w3)/A;d[i+3]=A}
  X(o).putImageData(id,0,0);return o}
/* déformation quelconque : grille de petits triangles affines, P(u,v) donne la position d'arrivée */
function warpGrid(c,P,N=26){const G=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const p=P(i/N,j/N);G.push(p);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  x0=Math.floor(x0);y0=Math.floor(y0);const k=Math.min(1,9000/Math.max(x1-x0,y1-y0)),o=mk(Math.ceil((x1-x0)*k)+1,Math.ceil((y1-y0)*k)+1),x=X(o);x.imageSmoothingQuality='high';const W=c.width,H=c.height;
  const tri=(s,t)=>{const[[u0,v0],[u1,v1],[u2,v2]]=s,[A,B,C]=t,D_=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);if(!D_)return;const m0=((B[0]-A[0])*(v2-v0)-(C[0]-A[0])*(v1-v0))/D_,m2=((C[0]-A[0])*(u1-u0)-(B[0]-A[0])*(u2-u0))/D_,m1=((B[1]-A[1])*(v2-v0)-(C[1]-A[1])*(v1-v0))/D_,m3=((C[1]-A[1])*(u1-u0)-(B[1]-A[1])*(u2-u0))/D_;
    const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3;x.save();x.beginPath();[A,B,C].forEach((q,i)=>{const l=Math.hypot(q[0]-cx,q[1]-cy)||1,z=1+.7/l;x[i?'lineTo':'moveTo'](cx+(q[0]-cx)*z,cy+(q[1]-cy)*z)});x.closePath();x.clip();x.transform(m0,m1,m2,m3,A[0]-m0*u0-m2*v0,A[1]-m1*u0-m3*v0);x.drawImage(c,0,0);x.restore()};
  const g=(i,j)=>{const p=G[j*(N+1)+i];return[(p[0]-x0)*k,(p[1]-y0)*k]};for(let j=0;j<N;j++)for(let i=0;i<N;i++){const s=[[i/N*W,j/N*H],[(i+1)/N*W,j/N*H],[(i+1)/N*W,(j+1)/N*H],[i/N*W,(j+1)/N*H]],t=[g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)];tri([s[0],s[1],s[2]],[t[0],t[1],t[2]]);tri([s[0],s[2],s[3]],[t[0],t[2],t[3]])}
  return{canvas:o,x:x0,y:y0,k}}
const quadWarp=(c,Q)=>warpGrid(c,homog(Q));
/* efface un défaut : cherche la texture voisine la plus proche, puis raccorde les teintes au bord */
function mend(c,mask,bb){const pad=6,x0=Math.max(0,Math.floor(bb.x)-pad),y0=Math.max(0,Math.floor(bb.y)-pad),w=Math.min(c.width,Math.ceil(bb.x+bb.w)+pad)-x0,h=Math.min(c.height,Math.ceil(bb.y+bb.h)+pad)-y0;if(w<3||h<3)return c;
  const S=X(c).getImageData(0,0,c.width,c.height).data,M=X(mask).getImageData(x0,y0,w,h).data,W=c.width,H=c.height,ins=new Uint8Array(w*h),rim=[];for(let i=0;i<w*h;i++)ins[i]=M[i*4+3]>20?1:0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!ins[i]&&(ins[i-1]||ins[i+1]||ins[i-w]||ins[i+w]))rim.push(i)}if(!rim.length)return c;
  const st=Math.max(1,rim.length/160|0);let best=null;for(let r=1;r<=4;r++)for(let a=0;a<20;a++){const t=a*Math.PI/10+r*.2,dx=Math.round(Math.cos(t)*w*(.65+r*.35)),dy=Math.round(Math.sin(t)*h*(.65+r*.35));if(x0+dx<0||y0+dy<0||x0+dx+w>W||y0+dy+h>H)continue;let e=0,hit=0;for(let k=0;k<rim.length;k+=st){const i=rim[k],x=i%w+x0,y=(i/w|0)+y0,p=(y*W+x)*4,q=((y+dy)*W+x+dx)*4;for(let z=0;z<3;z++)e+=(S[p+z]-S[q+z])**2;if(S[q+3]<200)hit=1}if(hit)continue;e*=1+r*.06;if(!best||e<best.e)best={e,dx,dy}}
  if(!best)return c;const F=new Float32Array(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(ins[i])continue;const p=((y+y0)*W+x+x0)*4,q=((y+y0+best.dy)*W+x+x0+best.dx)*4;for(let z=0;z<3;z++)F[i*3+z]=S[p+z]-S[q+z]}
  const avg=[0,0,0];for(const i of rim)for(let z=0;z<3;z++)avg[z]+=F[i*3+z]/rim.length;for(let i=0;i<w*h;i++)if(ins[i])for(let z=0;z<3;z++)F[i*3+z]=avg[z];
  const it=Math.min(400,Math.max(w,h)*3);for(let n=0;n<it;n++)for(let y=1;y<h-1;y++)for(let x=1+((y+n)&1);x<w-1;x+=2){const i=y*w+x;if(!ins[i])continue;for(let z=0;z<3;z++){const j=i*3+z,v=(F[j-3]+F[j+3]+F[j-w*3]+F[j+w*3])/4;F[j]+=(v-F[j])*1.7}}
  const o=clone(c),g=X(o),d=g.getImageData(x0,y0,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=M[i*4+3]/255;if(!ins[i])continue;const q=((y+y0+best.dy)*W+x+x0+best.dx)*4;for(let z=0;z<3;z++)d.data[i*4+z]=d.data[i*4+z]*(1-k)+(S[q+z]+F[i*3+z])*k;d.data[i*4+3]=Math.max(d.data[i*4+3],S[q+3]*k)}
  g.putImageData(d,x0,y0);return o}
const FILTERS={
 blur:{n:'Flou gaussien',pad:p=>p.r*2,ui:[['r','Rayon',0,200,8,.5,'px']],f:(c,p)=>gauss(c,p.r)},
 motion:{n:'Flou de mouvement',pad:p=>p.d/2,ui:[['a','Angle',-90,90,0,1,'°'],['d','Distance',1,400,60,1,'px']],f(c,p){const a=p.a*Math.PI/180,W=c.width,H=c.height,S=X(c).getImageData(0,0,W,H).data,o=mk(W,H),id=X(o).createImageData(W,H),d=id.data,N=clamp(Math.round(p.d/(p.d>60?2:1)),2,72),dx=[],dy=[],so=solidEdge(c);for(let i=0;i<N;i++){const t=(i/(N-1)-.5)*p.d;dx.push(Math.round(Math.cos(a)*t));dy.push(Math.round(-Math.sin(a)*t))}
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){let r=0,g=0,b=0,A=0;for(let k=0;k<N;k++){let u=x+dx[k],v=y+dy[k];if(so){u=u<0?0:u>=W?W-1:u;v=v<0?0:v>=H?H-1:v}else if(u<0||v<0||u>=W||v>=H)continue;const j=(v*W+u)*4,q=S[j+3];if(!q)continue;r+=S[j]*q;g+=S[j+1]*q;b+=S[j+2]*q;A+=q}if(A){d[i]=r/A;d[i+1]=g/A;d[i+2]=b/A;d[i+3]=A/N}}X(o).putImageData(id,0,0);return o}},
 sharp:{n:'Netteté',ui:[['a','Gain',0,400,90,1,'%'],['r','Rayon',.5,30,1.5,.1,'px']],f(c,p){const b=X(gauss(c,p.r)).getImageData(0,0,c.width,c.height).data,k=p.a/100;return px(c,d=>{for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)d[i+j]+=(d[i+j]-b[i+j])*k})}},
 glow:{n:'Halo lumineux',ui:[['r','Rayon',1,150,30,1,'px'],['t','Seuil',0,255,150,1,''],['a','Intensité',0,200,80,1,'%']],f(c,p){const hi=px(c,d=>{for(let i=0;i<d.length;i+=4){const k=clamp((lum(d[i],d[i+1],d[i+2])-p.t)/40,0,1);d[i]*=k;d[i+1]*=k;d[i+2]*=k}}),g=gauss(hi,p.r),o=clone(c),x=X(o);let a=p.a/100;while(a>0){gco(x,'screen',Math.min(1,a));x.drawImage(g,0,0);a--}gco(x,'source-over');return keepAlpha(o,c)}},
 grain:{n:'Grain',ui:[['a','Quantité',0,100,18,1,'%'],['s','Taille',1,8,1,1,'px'],['col','Couleur','bool',false]],f(c,p){const w=Math.ceil(c.width/p.s),h=Math.ceil(c.height/p.s);let z=7;const rnd=()=>{z^=z<<13;z^=z>>>17;z^=z<<5;return(z>>>0)/4294967296};const N=new Float32Array(w*h*(p.col?3:1));for(let i=0;i<N.length;i++)N[i]=(rnd()+rnd()-1)*p.a*2.2;
   return px(c,(d,W,H)=>{for(let y=0,i=0;y<H;y++){const o=(y/p.s|0)*w;for(let x=0;x<W;x++,i+=4){const q=o+(x/p.s|0);if(p.col){d[i]+=N[q*3];d[i+1]+=N[q*3+1];d[i+2]+=N[q*3+2]}else{const v=N[q];d[i]+=v;d[i+1]+=v;d[i+2]+=v}}}})}},
 pixel:{n:'Pixelliser (mosaïque)',ui:[['s','Taille des blocs',2,200,16,1,'px']],f(c,p){const a=mk(Math.ceil(c.width/p.s),Math.ceil(c.height/p.s)),x=X(a);x.imageSmoothingQuality='high';x.drawImage(c,0,0,c.width/p.s,c.height/p.s);const o=mk(c.width,c.height),y=X(o);y.imageSmoothingEnabled=false;y.drawImage(a,0,0,a.width*p.s,a.height*p.s);return o}},
 half:{n:'Trame de points',ui:[['s','Pas de trame',3,60,10,1,'px'],['a','Angle',0,90,45,1,'°'],['ink','Encre','color','#16090f'],['pap','Papier','color','#ffffff'],['col','Garder les couleurs','bool',false]],f(c,p){const s=p.s,a=p.a*Math.PI/180,W=c.width,H=c.height,S=X(c).getImageData(0,0,W,H).data,o=mk(W,H),x=X(o);x.fillStyle=p.pap;x.fillRect(0,0,W,H);x.fillStyle=p.ink;const R=Math.hypot(W,H)/2+s,co=Math.cos(a),si=Math.sin(a);
   for(let v=-R;v<R;v+=s)for(let u=-R;u<R;u+=s){const X0=W/2+u*co-v*si,Y0=H/2+u*si+v*co,ix=X0|0,iy=Y0|0;if(ix<0||iy<0||ix>=W||iy>=H)continue;const i=(iy*W+ix)*4,l=lum(S[i],S[i+1],S[i+2])/255,r=Math.sqrt(1-l)*s*.71;if(r<.2)continue;if(p.col)x.fillStyle=`rgb(${S[i]},${S[i+1]},${S[i+2]})`;x.beginPath();x.arc(X0,Y0,r,0,7);x.fill()}return keepAlpha(o,c)}},
 split:{n:'Décalage RVB',pad:p=>p.d,ui:[['d','Décalage',0,120,10,1,'px'],['a','Angle',-180,180,0,1,'°']],f(c,p){const so=solidEdge(c),a=p.a*Math.PI/180,dx=Math.cos(a)*p.d,dy=-Math.sin(a)*p.d,o=mk(c.width,c.height),O=X(o).createImageData(c.width,c.height),g=q=>X(q).getImageData(0,0,c.width,c.height).data,sh=(x,y)=>{const t=mk(c.width,c.height);if(so)X(t).drawImage(c,0,0);X(t).drawImage(c,x,y);return g(t)},A=sh(dx,dy),B=g(c),C=sh(-dx,-dy),d=O.data;for(let i=0;i<d.length;i+=4){const aa=Math.max(A[i+3],B[i+3],C[i+3]);d[i]=A[i]*A[i+3]/(aa||1);d[i+1]=B[i+1]*B[i+3]/(aa||1);d[i+2]=C[i+2]*C[i+3]/(aa||1);d[i+3]=aa}X(o).putImageData(O,0,0);return o}},
 wave:{n:'Ondulation',pad:p=>p.a,ui:[['a','Amplitude',0,150,18,1,'px'],['l','Longueur',8,800,160,1,'px'],['v','Verticale','bool',false]],f(c,p){const o=solidEdge(c)?clone(c):mk(c.width,c.height),x=X(o),n=p.v?c.width:c.height;for(let i=0;i<n;i++){const q=Math.sin(i/p.l*2*Math.PI)*p.a;p.v?x.drawImage(c,i,0,1,c.height,i,q,1,c.height):x.drawImage(c,0,i,c.width,1,q,i,c.width,1)}return o}},
 zoomb:{n:'Flou de zoom',ui:[['d','Force',1,60,18,1,'%'],['cx','Centre X',0,100,50,1,'%'],['cy','Centre Y',0,100,50,1,'%']],f(c,p){let o=clone(c);const X0=c.width*p.cx/100,Y0=c.height*p.cy/100;let k=p.d/100;for(let i=0;i<7;i++){const t=clone(o),x=X(t),z=1+k/(2**(i+1));x.globalAlpha=.5;x.setTransform(z,0,0,z,X0*(1-z),Y0*(1-z));x.drawImage(o,0,0);o=t}return o}},
 tilt:{n:'Flou de profondeur',ui:[['r','Rayon',1,60,12,1,'px'],['y','Zone nette',0,100,50,1,'%'],['h','Hauteur nette',2,100,30,1,'%']],f(c,p){const b=gauss(c,p.r),x=X(b),H=c.height,g=x.createLinearGradient(0,0,0,H),y=p.y/100,q=p.h/200,s=v=>clamp(v,0,1);g.addColorStop(s(y-q*2),'#0000');g.addColorStop(s(y-q),'#000');g.addColorStop(s(y+q),'#000');g.addColorStop(s(y+q*2),'#0000');const t=clone(c),z=X(t);gco(z,'destination-in');z.fillStyle=g;z.fillRect(0,0,c.width,H);x.drawImage(t,0,0);return b}},
 twirl:{n:'Tourbillon',ui:[['a','Angle',-720,720,180,5,'°'],['r','Rayon',5,150,80,1,'%']],f:(c,p)=>remap(c,(x,y,w,h)=>{const dx=x-w/2,dy=y-h/2,R=Math.min(w,h)/2*p.r/100,d=Math.hypot(dx,dy);if(d>=R)return[x,y];const a=-((1-d/R)**2)*p.a*Math.PI/180,co=Math.cos(a),si=Math.sin(a);return[w/2+dx*co-dy*si,h/2+dx*si+dy*co]})},
 bulge:{n:'Bulbe / pincement',ui:[['a','Force',-100,100,50,1,'%'],['r','Rayon',5,150,90,1,'%']],f:(c,p)=>remap(c,(x,y,w,h)=>{const dx=x-w/2,dy=y-h/2,R=Math.min(w,h)/2*p.r/100,d=Math.hypot(dx,dy)/R;if(d>=1||!d)return[x,y];const k=Math.pow(d,p.a/100*.9);return[w/2+dx*k,h/2+dy*k]})},
 median:{n:'Réduction du bruit',ui:[['s','Force',1,100,35,1,'%'],['r','Rayon',1,4,2,1,'px']],f(c,p){const W=c.width,H=c.height,S=X(c).getImageData(0,0,W,H).data,t=p.s*1.1+4,R=p.r;return px(c,d=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!S[i+3])continue;let r=0,g=0,b=0,n=0;for(let v=-R;v<=R;v++){const yy=y+v;if(yy<0||yy>=H)continue;for(let u=-R;u<=R;u++){const xx=x+u;if(xx<0||xx>=W)continue;const j=(yy*W+xx)*4,e=Math.abs(S[j]-S[i])+Math.abs(S[j+1]-S[i+1])+Math.abs(S[j+2]-S[i+2]);if(e>t*2)continue;const k=1-e/(t*2+1);r+=S[j]*k;g+=S[j+1]*k;b+=S[j+2]*k;n+=k}}d[i]=r/n;d[i+1]=g/n;d[i+2]=b/n}})}},
 edges:{n:'Contours',ui:[['a','Intensité',20,400,150,1,'%'],['inv','Trait sombre','bool',true]],f(c,p){const W=c.width,H=c.height,S=X(c).getImageData(0,0,W,H).data,L=new Float32Array(W*H);for(let i=0;i<L.length;i++)L[i]=lum(S[i*4],S[i*4+1],S[i*4+2]);const g=(x,y)=>L[clamp(y,0,H-1)*W+clamp(x,0,W-1)];return px(c,d=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=g(x+1,y-1)+2*g(x+1,y)+g(x+1,y+1)-g(x-1,y-1)-2*g(x-1,y)-g(x-1,y+1),b=g(x-1,y+1)+2*g(x,y+1)+g(x+1,y+1)-g(x-1,y-1)-2*g(x,y-1)-g(x+1,y-1);let v=Math.hypot(a,b)*p.a/200;if(p.inv)v=255-v;const i=(y*W+x)*4;d[i]=d[i+1]=d[i+2]=v}})}},
 toalpha:{n:'Retirer une couleur de fond',ui:[['c','Couleur à retirer','color','#ffffff'],['t','Tolérance',0,255,40,1,''],['s','Adoucir',1,200,50,1,'']],f(c,p){const[r,g,b]=rgb(p.c);return px(c,d=>{for(let i=0;i<d.length;i+=4){const e=Math.max(Math.abs(d[i]-r),Math.abs(d[i+1]-g),Math.abs(d[i+2]-b)),k=clamp((e-p.t)/p.s,0,1);if(k<1&&k>0){d[i]=r+(d[i]-r)/k;d[i+1]=g+(d[i+1]-g)/k;d[i+2]=b+(d[i+2]-b)/k}d[i+3]*=k}})}},
 vig:{n:'Vignettage',ui:[['a','Force',0,100,55,1,'%'],['s','Étendue',0,100,45,1,'%'],['c','Couleur','color','#000000']],f(c,p){const o=clone(c),x=X(o),w=c.width,h=c.height,R=Math.hypot(w,h)/2,[r,g,b]=rgb(p.c),q=x.createRadialGradient(w/2,h/2,R*(1-p.s/100)*.8,w/2,h/2,R);q.addColorStop(0,`rgba(${r},${g},${b},0)`);q.addColorStop(1,`rgba(${r},${g},${b},${p.a/100})`);gco(x,'source-atop');x.fillStyle=q;x.fillRect(0,0,w,h);gco(x,'source-over');return o}}};

function parseCube(txt){let n=0,mn=[0,0,0],mxv=[1,1,1];const v=[];for(const l of txt.split(/\r?\n/)){const t=l.trim();if(!t||t[0]==='#')continue;const q=t.split(/\s+/);
  if(q[0]==='LUT_3D_SIZE')n=+q[1];else if(q[0]==='LUT_1D_SIZE')throw Error('Les LUT 1D ne sont pas prises en charge : il faut un fichier .cube 3D.');else if(q[0]==='DOMAIN_MIN')mn=q.slice(1,4).map(Number);else if(q[0]==='DOMAIN_MAX')mxv=q.slice(1,4).map(Number);else if(/^[-+.\d]/.test(q[0])&&q.length>=3)v.push(+q[0],+q[1],+q[2])}
  if(n<2||n>129||v.length!==n*n*n*3||v.some(x=>!isFinite(x)))throw Error('Ce fichier .cube est incomplet ou illisible.');return{size:n,data:Float32Array.from(v),domain:[mn,mxv]}}
function histogram(c){const k=Math.min(1,420/Math.max(c.width,c.height)),a=mk(c.width*k,c.height*k);X(a).drawImage(c,0,0,a.width,a.height);const d=X(a).getImageData(0,0,a.width,a.height).data,H={rgb:new Uint32Array(256),r:new Uint32Array(256),g:new Uint32Array(256),b:new Uint32Array(256)};
  for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;H.r[d[i]]++;H.g[d[i+1]]++;H.b[d[i+2]]++;H.rgb[lum(d[i],d[i+1],d[i+2])|0]++}return H}
