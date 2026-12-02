const $=id=>document.getElementById(id);
const PAGES={A4:[210,297],A3:[297,420],A5:[148,210],B5:[176,250],Letter:[215.9,279.4]};
const QS={1:{q:.95},2:{q:.85,max:2600},3:{q:.7,max:1600},4:{q:.95,en:1}};
const QO={1:{q:.9,dpi:300},2:{q:.82,dpi:200},3:{q:.7,dpi:120},4:{q:.82,dpi:250,en:1}};
const nk=s=>s.toLowerCase().split(/(\d+)/).map(t=>/^\d+$/.test(t)?+t:t);
const cmp=(a,b)=>{const x=nk(a.name),y=nk(b.name);for(let i=0;i<Math.min(x.length,y.length);i++){if(x[i]<y[i])return-1;if(x[i]>y[i])return 1}return x.length-y.length};
let items=[],uid=0,docs=[],did=0,dragImgIdx=-1,dragDocIdx=-1,lbIdx=-1;
function openLightbox(idx){
  if(!items.length)return;
  lbIdx=(idx+items.length)%items.length;
  const it=items[lbIdx],im=$('lbi');
  im.src=it.url;im.alt=it.name;im.style.transform='rotate('+it.rot+'deg)';
  $('lbn').textContent=(lbIdx+1)+' / '+items.length+' · '+it.name;
  $('lbd').textContent=it.w+' × '+it.h+' px'+(it.rot?' · '+it.rot+'°':'');
  $('lbp').disabled=items.length<2;$('lbnx').disabled=items.length<2;
  openM('ovp');
}

async function add(files){
  const fs=[...files].filter(f=>f.type.startsWith('image/'));
  for(const f of fs){
    const url=URL.createObjectURL(f),img=new Image();img.src=url;
    try{await img.decode()}catch(e){continue}
    items.push({id:++uid,name:f.name,url,img,w:img.naturalWidth,h:img.naturalHeight,rot:0});
  }
  if($('as').checked)items.sort(cmp);
  render();
}
function render(){
  const ls=$('ls');ls.innerHTML='';
  items.forEach((it,i)=>{
    const d=document.createElement('div');d.className='it';
    d.innerHTML='<div class="th"><img alt=""></div><div class="mt"><div class="nm"></div><div class="d"></div></div><div class="ac"><button data-a="u" title="'+t('Lên')+'">◀</button><button data-a="d" title="'+t('Xuống')+'">▶</button><button data-a="r" title="'+t('Xoay 90°')+'">⟳</button><button data-a="x" title="'+t('Xóa')+'">✕</button></div>';
    const im=d.querySelector('img');im.src=it.url;im.style.transform='rotate('+it.rot+'deg)';
    if(it.rot%180)im.style.maxWidth=im.style.maxHeight='150px';
    d.querySelector('.nm').innerHTML='<span class="n">'+(i+1)+'</span>';
    d.querySelector('.nm').append(it.name);d.querySelector('.nm').title=it.name;
    d.querySelector('.d').textContent=it.w+' × '+it.h+' px';
    d.draggable=true;d.dataset.idx=i;
    d.addEventListener('dragstart',e=>{dragImgIdx=i;d.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(i))}catch(err){}});
    d.addEventListener('dragend',()=>{dragImgIdx=-1;d.classList.remove('dragging');ls.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'))});
    d.addEventListener('dragover',e=>{if(dragImgIdx<0||dragImgIdx===i)return;e.preventDefault();d.classList.add('drag-over')});
    d.addEventListener('dragleave',()=>d.classList.remove('drag-over'));
    d.addEventListener('drop',e=>{if(dragImgIdx<0||dragImgIdx===i)return;e.preventDefault();e.stopPropagation();const[mv]=items.splice(dragImgIdx,1);items.splice(i,0,mv);dragImgIdx=-1;render()});
    d.querySelector('.th').onclick=()=>openLightbox(i);
    d.querySelectorAll('button').forEach(b=>b.onclick=()=>act(it.id,b.dataset.a));
    ls.appendChild(d);
  });
  $('cnt').textContent=t('{0} ảnh',items.length);
  $('em').style.display=items.length?'none':'block';
  upd();
}
function act(id,a){
  const i=items.findIndex(x=>x.id===id);
  if(a==='x'){URL.revokeObjectURL(items[i].url);items.splice(i,1)}
  else if(a==='r')items[i].rot=(items[i].rot+90)%360;
  else{const j=a==='u'?i-1:i+1;if(j>=0&&j<items.length)[items[i],items[j]]=[items[j],items[i]]}
  render();
}
const dz=$('dz'),fi=$('fi');
dz.onclick=()=>fi.click();
fi.onchange=()=>{add(fi.files);fi.value=''};
['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('on')}));
['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('on')}));
dz.addEventListener('drop',ev=>add(ev.dataTransfer.files));
$('bs').onclick=()=>{items.sort(cmp);render()};
$('br').onclick=()=>{items.reverse();render()};
$('bc').onclick=()=>{items.forEach(x=>URL.revokeObjectURL(x.url));items=[];render();$('st').textContent=''};

const mm2tw=m=>Math.round(m/25.4*1440), mm2emu=m=>Math.round(m*36000);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');

function toBlob(c,q){return new Promise(r=>c.toBlob(r,'image/jpeg',q))}
function scaleTo(img,iw,ih,tw,th){
  let src=img,cw=iw,ch=ih;
  while(cw<tw){const nw=Math.min(tw,cw*2),nh=Math.round(ch*nw/cw),t=document.createElement('canvas');
    t.width=nw;t.height=nh;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,nw,nh);src=t;cw=nw;ch=nh}
  return src;
}
function enhance(c){
  const x=c.getContext('2d'),W=c.width,H=c.height,im=x.getImageData(0,0,W,H),d=im.data,N=W*H;
  const h=[new Uint32Array(256),new Uint32Array(256),new Uint32Array(256)];
  for(let i=0;i<d.length;i+=4){h[0][d[i]]++;h[1][d[i+1]]++;h[2][d[i+2]]++}
  const lut=h.map(a=>{let s=0,lo=0,hi=255;const t=N*.005;
    for(;lo<255;lo++){s+=a[lo];if(s>t)break}
    s=0;for(;hi>0;hi--){s+=a[hi];if(s>t)break}
    if(hi-lo<40){lo=0;hi=255}
    const l=new Uint8ClampedArray(256);for(let v=0;v<256;v++)l[v]=(v-lo)*255/(hi-lo);return l});
  for(let i=0;i<d.length;i+=4){
    const r=lut[0][d[i]],g=lut[1][d[i+1]],b=lut[2][d[i+2]],y=.299*r+.587*g+.114*b;
    d[i]=y+(r-y)*1.12;d[i+1]=y+(g-y)*1.12;d[i+2]=y+(b-y)*1.12;
  }
  const s=new Uint8ClampedArray(d),R=W*4;
  for(let y=1;y<H-1;y++)for(let i=1;i<W-1;i++){const p=y*R+i*4;
    for(let k=0;k<3;k++){
      const q=p+k,e=s[q],a=s[q-4],b=s[q+4],u=s[q-R],v=s[q+R],A=s[q-R-4],B=s[q-R+4],C=s[q+R-4],D=s[q+R+4];
      const mx=Math.max(a,b,u,v,A,B,C,D),mn=Math.min(a,b,u,v,A,B,C,D);
      if(e>mx+25||e<mn-25)d[q]=(a+b+u+v)/4;
      else{const bl=(4*e+2*(a+b+u+v)+A+B+C+D)/16;d[q]=e+1.1*(e-bl)}
    }}
  x.putImageData(im,0,0);
}
const upd=()=>{$('go').disabled=!(items.length||docs.length)};
function parse(t){const o=[];t.split(/\r?\n/).forEach(l=>{l=l.trim();if(!l)return;
  if(/^---+$/.test(l))o.push({k:'pb'});
  else if(/^#{1,3}\s/.test(l))o.push({k:'h',s:l.replace(/^#+\s*/,'')});
  else if(/^[-*•]\s+/.test(l))o.push({k:'b',s:l.replace(/^[-*•]\s+/,'')});
  else o.push({k:'p',s:l})});return o}
function txDocx(bl){return bl.map(b=>{
  if(b.k==='pb')return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const h=b.k==='h',bu=b.k==='b';
  return '<w:p><w:pPr><w:spacing w:before="'+(h?240:0)+'" w:after="'+(h?120:100)+'"/>'+(bu?'<w:ind w:left="540" w:hanging="270"/>':'')+'</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'+(h?'<w:b/><w:color w:val="1F3864"/><w:sz w:val="36"/>':'<w:sz w:val="24"/>')+'</w:rPr><w:t xml:space="preserve">'+(bu?'•  ':'')+esc(b.s)+'</w:t></w:r></w:p>'}).join('')}
function textPages(bl,PW,PH){
  const k=150/25.4,w=Math.round(PW*k),h=Math.round(PH*k),mg=20*k,cv=[],ff='system-ui,"Segoe UI",Roboto,Arial,sans-serif';let x,y,fnt;
  const np=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.textBaseline='top';x.font=fnt||'20px sans-serif';y=mg;cv.push(c)};
  np();
  for(const b of bl){
    if(b.k==='pb'){np();continue}
    const hd=b.k==='h',px=(hd?22:11.5)*150/72,lh=px*1.4,ind=b.k==='b'?9*k:0;
    fnt=(hd?'700 ':'400 ')+px+'px '+ff;x.font=fnt;
    const ls=[];let cur='';
    for(const wd of b.s.split(/\s+/)){const t=cur?cur+' '+wd:wd;if(cur&&x.measureText(t).width>w-2*mg-ind){ls.push(cur);cur=wd}else cur=t}
    ls.push(cur);
    if(hd&&y>mg)y+=lh*.5;
    ls.forEach((l,i)=>{if(y+lh>h-mg){np()}x.fillStyle=hd?'#1f3864':'#111';if(b.k==='b'&&!i)x.fillText('•',mg+2*k,y);x.fillText(l,mg+ind,y);y+=lh});
    y+=lh*(hd?.3:.25);
  }
  return cv}
const du=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).replace(/^data:/,''));f.readAsDataURL(new Blob([b],{type:'image/jpeg'}))});
const loadJs=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)});
async function needPptx(){
  if(window.PptxGenJS)return;
  for(const u of ['https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','https://cdnjs.cloudflare.com/ajax/libs/pptxgenjs/3.12.0/pptxgen.bundle.js','https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.min.js']){
    try{await loadJs(u);if(window.PptxGenJS)return}catch(e){}
  }
  throw new Error(t('Không tải được thư viện PowerPoint từ bất kỳ nguồn nào. Hãy kiểm tra mạng / tắt trình chặn quảng cáo rồi thử lại.'));
}
async function makePptx(bl,pages,base){
  await needPptx();
  const p=new PptxGenJS();p.layout='LAYOUT_WIDE';p.title=base;
  const sl=[];let cur=null;
  for(const b of bl){if(b.k==='pb'){cur=null}else if(b.k==='h'){cur={t:b.s,it:[]};sl.push(cur)}else{if(!cur){cur={t:'',it:[]};sl.push(cur)}cur.it.push(b)}}
  const out=[];
  sl.forEach(s=>{if(s.it.length<=6)out.push(s);else for(let i=0;i<s.it.length;i+=6)out.push({t:(s.t||base)+(i?t(' (tiếp)'):''),it:s.it.slice(i,i+6)})});
  out.forEach(s=>{const sd=p.addSlide();sd.background={color:'FFFFFF'};
    sd.addShape(p.ShapeType.rect,{x:0,y:0,w:13.33,h:1.15,fill:{color:'0B2545'},line:{color:'0B2545'}});
    sd.addShape(p.ShapeType.rect,{x:0,y:1.15,w:13.33,h:0.06,fill:{color:'E09F3E'},line:{color:'E09F3E'}});
    sd.addText(s.t||base,{x:.6,y:.15,w:12.1,h:.85,fontSize:30,bold:true,color:'FFFFFF',fontFace:'Calibri',valign:'middle',margin:0});
    if(s.it.length)sd.addText(s.it.map((b,i)=>({text:b.s,options:{bullet:true,breakLine:i<s.it.length-1,paraSpaceAfter:10}})),{x:.7,y:1.6,w:11.9,h:5.2,fontSize:22,color:'1F2937',fontFace:'Calibri',valign:'top',fit:'shrink'})});
  for(const g of pages){const sd=p.addSlide();sd.background={color:'F3F4F6'};const ar=g.w/g.h;let w=12.7,h=w/ar;if(h>6.9){h=6.9;w=h*ar}
    sd.addImage({data:await du(g.buf),x:(13.33-w)/2,y:(7.5-h)/2,w,h})}
  return p.write({outputType:'blob'})}
const FM={docx:['docx'],pdf:['pdf'],pptx:['pptx'],xlsx:['xlsx'],txt:['txt'],jpg:['jpg'],png:['png'],webp:['webp'],all:['docx','pdf','pptx','xlsx','txt']};
function parsePageRange(str,total){
  const s=(str||'').trim();
  if(!s)return Array.from({length:total},(_,i)=>i+1);
  const set=new Set();
  for(const part of s.split(/[,;]+/)){
    const p=part.trim();if(!p)continue;
    const m=/^(\d+)\s*-\s*(\d+)$/.exec(p);
    if(m){let a=Math.max(1,+m[1]),b=Math.min(total,+m[2]);if(a>b)[a,b]=[b,a];for(let k=a;k<=b;k++)set.add(k)}
    else if(/^\d+$/.test(p)){const k=+p;if(k>=1&&k<=total)set.add(k)}
  }
  const out=[...set].sort((a,b)=>a-b);
  return out.length?out:Array.from({length:total},(_,i)=>i+1);
}
const filterDocBl=d=>{
  if(d.e!=='pdf'||!$('pr')||!$('pr').value.trim())return d.bl;
  const maxP=d.pages||d.bl.reduce((m,b)=>Math.max(m,b._p||1),1);
  const keep=new Set(parsePageRange($('pr').value,maxP));
  return d.bl.filter(b=>!b._p||keep.has(b._p));
};
const allBl=(L=docs)=>L.flatMap((d,i)=>{const bl=filterDocBl(d);return i&&bl.length?[{k:'pb'},...bl]:bl});
const flat=bl=>bl.flatMap(b=>b.k==='tb'?b.rows.map(r=>({k:'p',s:r.join(' | ')})):[b]);
const tblXml=rows=>{const n=Math.max(1,...rows.map(r=>r.length));
  return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:space="0" w:color="999999"/>').join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+'<w:gridCol w:w="'+Math.floor(9000/n)+'"/>'.repeat(n)+'</w:tblGrid>'+
  rows.map(r=>'<w:tr>'+Array.from({length:n},(_,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+Math.floor(5000/n)+'" w:type="pct"/></w:tcPr><w:p><w:r><w:t xml:space="preserve">'+esc(String(r[i]==null?'':r[i]))+'</w:t></w:r></w:p></w:tc>').join('')+'</w:tr>').join('')+'</w:tbl><w:p/>'};
const docxBody=bl=>{let o='',run=[];const fl=()=>{if(run.length)o+=txDocx(run);run=[]};
  bl.forEach(b=>{if(b.k==='tb'){fl();o+=tblXml(b.rows)}else run.push(b)});fl();return o};
const makeTxt=bl=>new Blob(['\ufeff'+bl.map(b=>b.k==='pb'?'\n----------------------------------------\n':b.k==='h'?'\n'+b.s+'\n':b.k==='b'?'• '+b.s:b.k==='tb'?b.rows.map(r=>r.join('\t')).join('\n'):b.s).join('\n')],{type:'text/plain;charset=utf-8'});
async function need(chk,urls,msg){if(chk())return;for(const u of urls){try{await loadJs(u);if(chk())return}catch(e){}}throw new Error(t(msg))}
const needX=()=>need(()=>window.XLSX,['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'],'Không tải được thư viện Excel. Kiểm tra mạng hoặc tắt trình chặn quảng cáo rồi thử lại.');
async function needPdf(){
  await need(()=>window.pdfjsLib,['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'],'Không tải được bộ đọc PDF. Kiểm tra mạng rồi thử lại.');
  if(pdfjsLib.GlobalWorkerOptions.workerSrc)return;
  for(const u of ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js']){
    try{const t=await (await fetch(u)).text();pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));return}catch(e){}}
  throw new Error(t('Không tải được bộ đọc PDF.'))}
const cln=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/\s+/g,' ').trim();
async function readX(f,e){await needX();
  const wb=e==='csv'?XLSX.read(await f.text(),{type:'string'}):XLSX.read(await f.arrayBuffer(),{type:'array'}),o=[];
  wb.SheetNames.forEach(n=>{const r=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:''}).map(r=>r.map(cln)).filter(r=>r.some(c=>c));
    if(!r.length)return;if(o.length)o.push({k:'pb'});if(e!=='csv')o.push({k:'h',s:n});o.push({k:'tb',rows:r})});
  return o}
async function readDocx(f){
  const z=await JSZip.loadAsync(await f.arrayBuffer()),xf=z.file('word/document.xml');if(!xf)throw new Error(t('không phải file .docx hợp lệ'));
  const d=new DOMParser().parseFromString(await xf.async('string'),'application/xml'),o=[],body=d.getElementsByTagName('w:body')[0],
  tx=p=>cln([...p.getElementsByTagName('w:t')].map(t=>t.textContent).join(''));
  [...body.children].forEach(n=>{
    if(n.nodeName==='w:p'){
      if([...n.getElementsByTagName('w:br')].some(b=>b.getAttribute('w:type')==='page'))o.push({k:'pb'});
      const s=tx(n);if(!s)return;const ps=n.getElementsByTagName('w:pStyle')[0],st=ps?ps.getAttribute('w:val')||'':'';
      o.push(/^(heading|title|subtitle)/i.test(st)?{k:'h',s}:(n.getElementsByTagName('w:numPr').length||/^(ListBullet|ListNumber)/i.test(st))?{k:'b',s}:{k:'p',s})}
    else if(n.nodeName==='w:tbl'){
      const rows=[...n.getElementsByTagName('w:tr')].map(r=>[...r.getElementsByTagName('w:tc')].map(c=>cln([...c.getElementsByTagName('w:p')].map(tx).join(' ')))).filter(r=>r.some(c=>c));
      if(rows.length)o.push({k:'tb',rows})}});
  return o}
async function readPptx(f){
  const z=await JSZip.loadAsync(await f.arrayBuffer()),o=[],
  ns=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.match(/\d+/)[0]-b.match(/\d+/)[0]);
  if(!ns.length)throw new Error(t('không phải file .pptx hợp lệ'));
  for(const n of ns){const d=new DOMParser().parseFromString(await z.file(n).async('string'),'application/xml');if(o.length)o.push({k:'pb'});
    for(const sp of d.getElementsByTagName('p:sp')){const ph=sp.getElementsByTagName('p:ph')[0],ty=ph?ph.getAttribute('type')||'body':'x';
      if(/^(sldNum|ftr|dt)$/.test(ty))continue;
      for(const p of sp.getElementsByTagName('a:p')){const s=cln([...p.getElementsByTagName('a:t')].map(t=>t.textContent).join(''));if(s)o.push({k:/title/i.test(ty)?'h':'b',s})}}
    for(const t of d.getElementsByTagName('a:tbl')){const rows=[...t.getElementsByTagName('a:tr')].map(r=>[...r.getElementsByTagName('a:tc')].map(c=>cln(c.textContent))).filter(r=>r.some(c=>c));if(rows.length)o.push({k:'tb',rows})}}
  return o}
async function readPdf(f){
  await needPdf();const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,o=[];
  for(let n=1;n<=pdf.numPages;n++){
    $('st').textContent=t('Đang đọc {0} (trang {1}/{2})…',f.name,n,pdf.numPages);
    const tc=await (await pdf.getPage(n)).getTextContent(),its=tc.items.filter(t=>t.str.trim()).map(t=>({s:t.str,x:t.transform[4],y:t.transform[5],h:Math.abs(t.transform[3])||t.height||10,w:t.width||0}));
    its.sort((a,b)=>b.y-a.y);const ln=[];
    its.forEach(t=>{const l=ln[ln.length-1];if(l&&Math.abs(l.y-t.y)<Math.max(2,l.h*.5)){l.t.push(t);l.h=Math.max(l.h,t.h)}else ln.push({y:t.y,h:t.h,t:[t]})});
    const hs=ln.map(l=>l.h).sort((a,b)=>a-b),med=hs[hs.length>>1]||10;let last=null,pl=null,first=true;
    ln.forEach(l=>{const s=cln(l.t.sort((a,b)=>a.x-b.x).map((t,i,a)=>(i&&t.x-(a[i-1].x+a[i-1].w)>l.h*.15?' ':'')+t.s).join(''));if(!s)return;
      if(first&&o.length)o.push({k:'pb'});first=false;
      if(l.h>med*1.25&&s.length<120){o.push(last={k:'h',s,_p:n})}
      else if(/^[•▪◦●·\-–*]\s+/.test(s)){o.push(last={k:'b',s:s.replace(/^[•▪◦●·\-–*]\s+/,''),_p:n})}
      else if(last&&last.k==='p'&&last._p===n&&pl&&pl.y-l.y<pl.h*1.8&&!/[.!?:;]$/.test(last.s)){last.s+=' '+s}
      else o.push(last={k:'p',s,_p:n});
      pl=l})}
  o._pages=pdf.numPages;return o}
async function readDoc(f,e){
  if(e==='txt'||e==='md')return parse(await f.text());
  if(e==='csv'||e==='xlsx'||e==='xls')return readX(f,e);
  if(e==='docx')return readDocx(f);if(e==='pptx')return readPptx(f);if(e==='pdf')return readPdf(f);return[]}
async function addDocs(files){
  const fs=[...files],im=fs.filter(f=>f.type.startsWith('image/')),errs=[];if(im.length)add(im);
  for(const f of fs){const e=(f.name.split('.').pop()||'').toLowerCase();if(!['txt','md','csv','docx','pdf','pptx','xlsx','xls'].includes(e))continue;
    try{$('st').textContent=t('Đang đọc {0}…',f.name);const bl=await readDoc(f,e);
      if(!bl.length&&e!=='pdf')throw new Error(t('không tìm thấy nội dung chữ (có thể là file trống)'));if(!bl.length)errs.push(t('{0}: PDF không có lớp chữ (bản scan), chỉ dùng được chế độ giữ nguyên giao diện.',f.name));
      docs.push({id:++did,name:f.name,e,bl,file:f,pages:bl._pages||0})}catch(x){errs.push(f.name+': '+x.message)}}
  $('st').textContent=errs.join(' · ');renderDocs()}
function renderDocs(){
  const L=$('dls');L.innerHTML='';
  docs.forEach((d,i)=>{const r=document.createElement('div');r.className='dr';
    r.innerHTML='<span class="n">'+(i+1)+'</span><span class="nm"></span><span class="d"></span><button data-a="u" title="'+t('Lên')+'">▲</button><button data-a="d" title="'+t('Xuống')+'">▼</button><button data-a="x" title="'+t('Xóa')+'">✕</button>';
    r.querySelector('.nm').textContent=d.name;r.querySelector('.d').textContent=d.e.toUpperCase()+' · '+(d.e==='pdf'&&d.pages?t('{0} trang',d.pages):t('{0} khối',d.bl.length));
    r.draggable=true;
    r.addEventListener('dragstart',e=>{dragDocIdx=i;r.classList.add('dragging');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(i))}catch(err){}});
    r.addEventListener('dragend',()=>{dragDocIdx=-1;r.classList.remove('dragging');L.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'))});
    r.addEventListener('dragover',e=>{if(dragDocIdx<0||dragDocIdx===i)return;e.preventDefault();r.classList.add('drag-over')});
    r.addEventListener('dragleave',()=>r.classList.remove('drag-over'));
    r.addEventListener('drop',e=>{if(dragDocIdx<0||dragDocIdx===i)return;e.preventDefault();e.stopPropagation();const[mv]=docs.splice(dragDocIdx,1);docs.splice(i,0,mv);dragDocIdx=-1;renderDocs()});
    r.querySelectorAll('button').forEach(b=>b.onclick=()=>{const j=docs.findIndex(x=>x.id===d.id),a=b.dataset.a;
      if(a==='x')docs.splice(j,1);else{const k=a==='u'?j-1:j+1;if(k>=0&&k<docs.length)[docs[j],docs[k]]=[docs[k],docs[j]]}renderDocs()});
    L.appendChild(r)});
  const prWrap=$('prx');if(prWrap)prWrap.style.display=docs.some(d=>d.e==='pdf')?'':'none';
  $('dcnt').textContent=t('📚 Tài liệu ({0})',docs.length);upd()}
const dz2=$('dz2'),fd=$('fd');
dz2.onclick=()=>fd.click();fd.onchange=()=>{addDocs(fd.files);fd.value=''};
['dragenter','dragover'].forEach(e=>dz2.addEventListener(e,ev=>{ev.preventDefault();dz2.classList.add('on')}));
['dragleave','drop'].forEach(e=>dz2.addEventListener(e,ev=>{ev.preventDefault();dz2.classList.remove('on')}));
dz2.addEventListener('drop',ev=>addDocs(ev.dataTransfer.files));
$('dc').onclick=()=>{docs=[];renderDocs()};
window.addEventListener('paste',e=>{
  if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
  const dt=e.clipboardData;if(!dt||!dt.items)return;
  const imgs=[];
  for(const it of dt.items){if(it.kind==='file'&&it.type.startsWith('image/')){const f=it.getAsFile();if(f)imgs.push(new File([f],'clipboard_'+(Date.now()+imgs.length)+'.'+(f.type.split('/')[1]||'png'),{type:f.type}))}}
  if(imgs.length){add(imgs);$('st').textContent=t('Đã dán {0} ảnh từ bộ nhớ tạm.',imgs.length)}
});
async function makeXlsx(bl){
  await needX();const wb=XLSX.utils.book_new(),tx=[],tb=[],used=new Set();let last='';
  bl.forEach(b=>{if(b.k==='tb')tb.push([last,b.rows]);else if(b.k!=='pb'){tx.push([b.k==='b'?'• '+b.s:b.s]);if(b.k==='h')last=b.s}});
  const nm=s=>{let n=cln(s||t('Bảng')).replace(/[\\\/?*\[\]:]/g,' ').slice(0,28)||'Bảng',k=n,i=1;while(used.has(k.toLowerCase()))k=n+' '+(++i);used.add(k.toLowerCase());return k};
  tb.forEach(([n,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(r.map(row=>row.map(c=>/^-?(0|[1-9]\d*)(\.\d+)?$/.test(c)?+c:c))),nm(n)));
  if(!tb.length||bl.some(b=>b.k!=='tb'&&b.k!=='pb'&&b.k!=='h')){const ws=XLSX.utils.aoa_to_sheet(tx.length?tx:[['']]);ws['!cols']=[{wch:100}];XLSX.utils.book_append_sheet(wb,ws,nm(t('Nội dung')))}
  return new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
$('lg').value=lang;
$('lg').addEventListener('change',()=>{lang=$('lg').value;applyLang();render();renderDocs();updInfo()});

// ======================= modals =======================
const openM=id=>{const o=$(id);o.classList.add('show');o.setAttribute('aria-hidden','false');setTimeout(()=>{const b=o.querySelector('button.pri');b&&b.focus()},80)};
const closeM=id=>{const o=$(id);o.classList.remove('show');o.setAttribute('aria-hidden','true')};
document.addEventListener('keydown',e=>{
  if($('ovp').classList.contains('show')){
    if(e.key==='Escape')closeM('ovp');
    else if(e.key==='ArrowLeft'&&items.length>1)openLightbox(lbIdx-1);
    else if(e.key==='ArrowRight'&&items.length>1)openLightbox(lbIdx+1);
    return;
  }
  if(e.key!=='Escape'||document.querySelector('.dd.open'))return;
  if($('ovi').classList.contains('show'))$('ix').click();else if($('ovw').classList.contains('show'))$('wc').click()
});
$('ovp').addEventListener('click',e=>{if(e.target===$('ovp'))closeM('ovp')});
$('lbx').onclick=()=>closeM('ovp');
$('lbp').onclick=()=>openLightbox(lbIdx-1);
$('lbnx').onclick=()=>openLightbox(lbIdx+1);
$('lbr').onclick=()=>{if(lbIdx<0||!items[lbIdx])return;items[lbIdx].rot=(items[lbIdx].rot+90)%360;render();openLightbox(lbIdx)};
const confirmSame=names=>new Promise(res=>{
  const ul=$('cl');ul.innerHTML='';names.forEach(n=>{const li=document.createElement('li');li.textContent=n;ul.appendChild(li)});
  const done=v=>{closeM('ovc');setTimeout(()=>{$('cy').onclick=$('cn').onclick=null},350);res(v)};
  $('cy').onclick=()=>done(true);$('cn').onclick=()=>done(false);openM('ovc')});

// ======================= helpers =======================
const tick=()=>new Promise(r=>setTimeout(r,16));
const sameFmt=(e,f)=>e===f||(f==='txt'&&e==='md');
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return[c,x]};
const toBl=(c,m,q)=>new Promise(r=>c.toBlob(r,m,q));
const FF=f=>'"'+(f||'Calibri')+'",Calibri,Carlito,Arial,"Helvetica Neue",sans-serif';
const chd=(n,tg)=>n?[...n.children].find(c=>c.nodeName===tg)||null:null,AT=(n,a)=>n?n.getAttribute(a):null,g1=(n,tg)=>n?n.getElementsByTagName(tg)[0]||null:null;
const xmlOf=async(z,n)=>{const o=z.file(n);return o?new DOMParser().parseFromString(await o.async('string'),'application/xml'):null};

// ---- bố cục chữ dùng chung (Word + PowerPoint) ----
function wrapRuns(x,runs,W,ind,al){
  const lines=[];let L={it:[],w:0,h:0,s:0};
  const push=last=>{L.last=last;L.al=al;lines.push(L);L={it:[],w:0,h:0,s:0}};
  for(const r of runs){
    if(r.br){push(true);continue}
    const tk=r.img?[{img:r.img,w:r.w,h:r.h,s:r.h}]:String(r.t).split(/(\s+)/).filter(s=>s!=='').map(s=>({t:s,f:r.f,s:r.s,c:r.c,u:r.u,sp:/^\s+$/.test(s)}));
    for(const k of tk){
      if(!k.img){x.font=k.f;k.w=x.measureText(k.t).width;k.h=k.s*1.2}
      const lim=W-(lines.length?0:ind);
      if(!k.sp&&L.w+k.w>lim&&L.it.some(i=>!i.sp)){while(L.it.length&&L.it[L.it.length-1].sp){L.w-=L.it.pop().w}push(false)}
      if(k.sp&&!L.it.length)continue;
      L.it.push(k);L.w+=k.w;L.h=Math.max(L.h,k.h);L.s=Math.max(L.s,k.s)}}
  push(true);return lines}
function drawLine(x,L,X0,y,W,off,lh){
  const sp=L.it.filter(k=>k.sp).length,av=W-off;let sx=X0+off,ex=0;
  if(L.al==='ctr'||L.al==='center')sx+=(av-L.w)/2;else if(L.al==='r'||L.al==='right'||L.al==='end')sx+=av-L.w;else if((L.al==='both'||L.al==='just')&&!L.last&&sp)ex=(av-L.w)/sp;
  const base=y+(lh-L.h)/2+L.s*.92;let cx=sx;x.textBaseline='alphabetic';
  L.it.forEach(k=>{if(k.img)x.drawImage(k.img,cx,base-k.h,k.w,k.h);else{x.font=k.f;x.fillStyle=k.c||'#000';x.fillText(k.t,cx,base);if(k.u)x.fillRect(cx,base+k.s*.1,k.w,Math.max(1,k.s*.06))}cx+=k.w+(k.sp?ex:0)})}

// ======================= bộ dựng trang: DOCX =======================
async function renderDocx(f,dpi){
  const z=await JSZip.loadAsync(await f.arrayBuffer()),K=dpi/72,tw=v=>v/20*K,em=v=>v/12700*K;
  const doc=await xmlOf(z,'word/document.xml'),sty=await xmlOf(z,'word/styles.xml'),num=await xmlOf(z,'word/numbering.xml'),rel=await xmlOf(z,'word/_rels/document.xml.rels');
  if(!doc)throw new Error(t('không phải file .docx hợp lệ'));
  const A=AT,ch=chd,on=n=>n&&!['0','false','none'].includes(A(n,'w:val'));
  const rp=n=>{const o={};if(!n)return o;let g=ch(n,'w:sz');if(g)o.sz=+A(g,'w:val')/2;if(g=ch(n,'w:b'))o.b=on(g);if(g=ch(n,'w:i'))o.i=on(g);if(g=ch(n,'w:u'))o.u=on(g);
    if((g=ch(n,'w:color'))&&A(g,'w:val')!=='auto')o.c='#'+A(g,'w:val');if(g=ch(n,'w:rFonts'))o.f=A(g,'w:ascii')||A(g,'w:hAnsi')||undefined;if(g=ch(n,'w:caps'))o.caps=on(g);return o};
  const pp=n=>{const o={};if(!n)return o;let g=ch(n,'w:jc');if(g)o.jc=A(g,'w:val');
    if(g=ch(n,'w:spacing')){if(A(g,'w:before')!=null)o.bf=+A(g,'w:before');if(A(g,'w:after')!=null)o.af=+A(g,'w:after');if(A(g,'w:line')!=null){o.ln=+A(g,'w:line');o.lr=A(g,'w:lineRule')||'auto'}}
    if(g=ch(n,'w:ind'))['left','start','firstLine','hanging'].forEach(a=>{if(A(g,'w:'+a)!=null)o[a==='start'?'left':a]=+A(g,'w:'+a)});
    if(g=ch(n,'w:numPr'))o.num={id:A(ch(g,'w:numId'),'w:val'),lv:+(A(ch(g,'w:ilvl'),'w:val')||0)};if(ch(n,'w:pageBreakBefore'))o.pbb=true;return o};
  const S={};let defId=null;if(sty)[...sty.getElementsByTagName('w:style')].forEach(s=>{const id=A(s,'w:styleId');S[id]={id,b:A(ch(s,'w:basedOn'),'w:val'),r:ch(s,'w:rPr'),p:ch(s,'w:pPr'),ty:A(s,'w:type')};if(A(s,'w:type')==='paragraph'&&A(s,'w:default')==='1')defId=id});
  const chain=id=>{const a=[];let s=S[id],n=0;while(s&&n++<12){a.unshift(s);s=S[s.b]}return a};
  const dr=sty&&g1(sty,'w:docDefaults'),ddR=rp(ch(ch(dr,'w:rPrDefault'),'w:rPr')),ddP=pp(ch(ch(dr,'w:pPrDefault'),'w:pPr'));
  const rm={};if(rel)[...rel.getElementsByTagName('Relationship')].forEach(r=>rm[A(r,'Id')]=A(r,'Target'));
  const IM={};for(const b of doc.getElementsByTagName('a:blip')){const id=A(b,'r:embed');if(id&&!IM[id]&&rm[id]){const fl=z.file('word/'+rm[id].replace(/^\/?(word\/)?/,''));if(fl)try{IM[id]=await createImageBitmap(await fl.async('blob'))}catch(e){}}}
  const nd=(id,lv)=>{if(!num)return null;const n=[...num.getElementsByTagName('w:num')].find(e=>A(e,'w:numId')===id);if(!n)return null;const an=A(ch(n,'w:abstractNumId'),'w:val'),a=[...num.getElementsByTagName('w:abstractNum')].find(e=>A(e,'w:abstractNumId')===an);if(!a)return null;const l=[...a.getElementsByTagName('w:lvl')].find(e=>+A(e,'w:ilvl')===lv);if(!l)return null;const q=pp(ch(l,'w:pPr'));return{fmt:A(ch(l,'w:numFmt'),'w:val'),txt:A(ch(l,'w:lvlText'),'w:val')||'',left:q.left,hang:q.hanging}};
  const fmtN=(n,f)=>f==='lowerLetter'?String.fromCharCode(96+(n-1)%26+1):f==='upperLetter'?String.fromCharCode(64+(n-1)%26+1):f==='lowerRoman'||f==='upperRoman'?(()=>{let r='',v=[[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];v.forEach(([a,b])=>{while(n>=a){r+=b;n-=a}});return f==='upperRoman'?r.toUpperCase():r})():String(n);
  const CT={};
  const body=g1(doc,'w:body'),sc=ch(body,'w:sectPr'),pz=ch(sc,'w:pgSz'),pm=ch(sc,'w:pgMar');
  const PWt=+(A(pz,'w:w')||11906),PHt=+(A(pz,'w:h')||16838),M={t:+(A(pm,'w:top')||1440),b:+(A(pm,'w:bottom')||1440),l:+(A(pm,'w:left')||1440),r:+(A(pm,'w:right')||1440)};
  const PWp=tw(PWt),PHp=tw(PHt),LM=tw(M.l),TM=tw(M.t),BM=PHp-tw(M.b),CW=PWp-tw(M.l)-tw(M.r),out=[];let cv,cx,y;
  const np=()=>{[cv,cx]=mkc(PWp,PHp);cv._mm=[PWt/1440*25.4,PHt/1440*25.4];out.push(cv);y=TM};np();
  const runsOf=(p,base)=>{const o=[];const walk=n=>{for(const c of n.children){
    if(c.nodeName==='w:r'){const rs=ch(c,'w:rPr'),pr=Object.assign({},base,...chain(A(ch(rs,'w:rStyle'),'w:val')).map(s=>rp(s.r)),rp(rs));
      for(const e of c.children){if(e.nodeName==='w:t')o.push({t:pr.caps?e.textContent.toUpperCase():e.textContent,pr});else if(e.nodeName==='w:tab')o.push({t:'    ',pr});
        else if(e.nodeName==='w:br')o.push(A(e,'w:type')==='page'?{pb:true}:{br:true});else if(e.nodeName==='w:drawing'||e.nodeName==='w:pict')o.push({dr:e})}}
    else if(/^w:(hyperlink|smartTag|ins|sdt|sdtContent|fldSimple)$/.test(c.nodeName))walk(c)}};walk(p);return o};
  const lay=(p,W)=>{
    const ppr=ch(p,'w:pPr'),sid=A(ch(ppr,'w:pStyle'),'w:val')||defId,cs=chain(sid);
    const P=Object.assign({},ddP,...cs.map(s=>pp(s.p)),pp(ppr)),base=Object.assign({sz:11,f:'Calibri'},ddR,...cs.map(s=>rp(s.r)));
    let lbl=null,left=P.left,hang=P.hanging;
    if(P.num&&P.num.id&&P.num.id!=='0'){const d=nd(P.num.id,P.num.lv);if(d){const k=P.num.id+':'+P.num.lv;CT[k]=(CT[k]||0)+1;for(let v=P.num.lv+1;v<9;v++)delete CT[P.num.id+':'+v];
      lbl=d.fmt==='bullet'?'•':d.txt.replace(/%(\d)/g,(_,n)=>fmtN(+n===P.num.lv+1?CT[k]:(CT[P.num.id+':'+(n-1)]||1),d.fmt));if(left==null)left=d.left||720;if(hang==null)hang=d.hang||360}}
    const L0=tw(left||0),fi=lbl?0:tw((P.firstLine||0)-(hang||0)),lx=tw((left||0)-(hang||0)),runs=[];let pbA=false;
    for(const r of runsOf(p,base)){
      if(r.pb){pbA=true;continue}if(r.br){runs.push(r);continue}
      if(r.dr){const ex=g1(r.dr,'wp:extent'),b=g1(r.dr,'a:blip'),im=b&&IM[AT(b,'r:embed')];if(im&&ex){let w=em(+AT(ex,'cx')),h=em(+AT(ex,'cy'));if(w>W-L0){h*=(W-L0)/w;w=W-L0}runs.push({img:im,w,h})}continue}
      const q=r.pr;runs.push({t:r.t,f:(q.i?'italic ':'')+(q.b?'bold ':'')+(q.sz*K)+'px '+FF(q.f),s:q.sz*K,c:q.c,u:q.u})}
    if(!runs.some(r=>r.img||(r.t&&r.t.trim())))runs.push({t:' ',f:(base.sz*K)+'px '+FF(base.f),s:base.sz*K});
    const lines=wrapRuns(cx,runs,Math.max(W-L0,20),fi,P.jc),fx=P.ln&&P.lr!=='auto'?tw(P.ln):0,mu=P.ln&&P.lr==='auto'?P.ln/240:1;
    return{lines,P,L0,fi,lx,lbl,lf:(base.b?'bold ':'')+(base.sz*K)+'px '+FF(base.f),lc:base.c,bf:tw(P.bf||0),af:tw(P.af||0),fx,mu,pbA}};
  const lhf=(a,L)=>a.P.lr==='atLeast'?Math.max(a.fx,L.h):(a.fx||L.h*a.mu);
  const lab=(a,x0,yy,h,L)=>{cx.font=a.lf;cx.fillStyle=a.lc||'#000';cx.textBaseline='alphabetic';cx.fillText(a.lbl,x0,yy+(h-L.h)/2+L.s*.92)};
  const place=a=>{if(a.P.pbb&&y>TM)np();y+=a.bf;
    a.lines.forEach((L,i)=>{const h=lhf(a,L);if(y+h>BM&&y>TM+1)np();drawLine(cx,L,LM+a.L0,y,CW-a.L0,i?0:a.fi,h);if(!i&&a.lbl)lab(a,LM+a.lx,y,h,L);y+=h});
    y+=a.af;if(a.pbA)np()};
  const tbl=tb=>{
    const tp=ch(tb,'w:tblPr'),bd=ch(tp,'w:tblBorders'),ts=A(ch(tp,'w:tblStyle'),'w:val')||'',grid=ch(tb,'w:tblGrid'),cols=grid?[...grid.children].map(g=>tw(+A(g,'w:w'))):[];
    const rows=[...tb.children].filter(c=>c.nodeName==='w:tr'),tcs=r=>[...r.children].filter(c=>c.nodeName==='w:tc'),spn=c=>+(A(ch(ch(c,'w:tcPr'),'w:gridSpan'),'w:val')||1);
    const nc=Math.max(cols.length,...rows.map(r=>tcs(r).reduce((a,c)=>a+spn(c),0)));if(!cols.length)for(let i=0;i<nc;i++)cols.push(CW/nc);
    let tot=cols.reduce((a,b)=>a+b,0);if(tot>CW){const k=CW/tot;cols.forEach((c,i)=>cols[i]=c*k)}
    const border=(!!bd&&[...bd.children].some(b=>!['nil','none'].includes(A(b,'w:val'))))||/grid/i.test(ts),pad=tw(108);
    rows.forEach(r=>{const cells=[];let ci=0;
      tcs(r).forEach(c=>{const sp=spn(c),w=cols.slice(ci,ci+sp).reduce((a,b)=>a+b,0),x0=cols.slice(0,ci).reduce((a,b)=>a+b,0);
        const ps=[...c.children].filter(e=>e.nodeName==='w:p').map(p=>lay(p,w-2*pad)),h=ps.reduce((a,p)=>a+p.bf+p.lines.reduce((s,L)=>s+lhf(p,L),0)+p.af,0),sh=A(ch(ch(c,'w:tcPr'),'w:shd'),'w:fill');
        cells.push({ps,w,x0,h,sh:sh&&sh!=='auto'?'#'+sh:null});ci+=sp});
      const rh=Math.max(tw(+(A(ch(ch(r,'w:trPr'),'w:trHeight'),'w:val')||0)),...cells.map(c=>c.h))+tw(60);
      if(y+rh>BM&&y>TM+1)np();
      cells.forEach(c=>{if(c.sh){cx.fillStyle=c.sh;cx.fillRect(LM+c.x0,y,c.w,rh)}let yy=y+tw(30);
        c.ps.forEach(p=>{yy+=p.bf;p.lines.forEach((L,i)=>{const h=lhf(p,L);drawLine(cx,L,LM+c.x0+pad+p.L0,yy,c.w-2*pad-p.L0,i?0:p.fi,h);if(!i&&p.lbl)lab(p,LM+c.x0+pad+p.lx,yy,h,L);yy+=h});yy+=p.af});
        if(border){cx.strokeStyle='#000';cx.lineWidth=Math.max(1,K*.5);cx.strokeRect(LM+c.x0,y,c.w,rh)}});
      y+=rh});y+=tw(120)};
  const walkB=n=>{for(const c of n.children){if(c.nodeName==='w:p')place(lay(c,CW));else if(c.nodeName==='w:tbl')tbl(c);else if(c.nodeName==='w:sdt')walkB(ch(c,'w:sdtContent')||c)}};
  walkB(body);if(out.length>1&&y===TM)out.pop();return out}

// ======================= bộ dựng trang: PPTX =======================
async function renderPptx(f,dpi){
  const z=await JSZip.loadAsync(await f.arrayBuffer()),K=dpi/72,e2=v=>v/914400*dpi,A=AT,ch=chd;
  const pres=await xmlOf(z,'ppt/presentation.xml'),sz=g1(pres,'p:sldSz');if(!sz)throw new Error(t('không phải file .pptx hợp lệ'));
  const W=e2(+A(sz,'cx')),H=e2(+A(sz,'cy')),mmW=+A(sz,'cx')/36000,mmH=+A(sz,'cy')/36000;
  const th=await xmlOf(z,'ppt/theme/theme1.xml'),TC={},TF={};
  if(th){const cs=g1(th,'a:clrScheme');if(cs)[...cs.children].forEach(c=>{const v=c.firstElementChild;TC[c.nodeName.replace('a:','')]=v?(v.nodeName==='a:sysClr'?A(v,'lastClr'):A(v,'val')):null});
    ['major','minor'].forEach(k=>{const n=g1(th,'a:'+k+'Font');TF[k]=n&&A(ch(n,'a:latin'),'typeface')})}
  const clr=n=>{const c=n&&[...n.children].find(e=>/^a:(srgbClr|schemeClr|sysClr)$/.test(e.nodeName));if(!c)return null;
    const v=c.nodeName==='a:srgbClr'?A(c,'val'):c.nodeName==='a:sysClr'?A(c,'lastClr'):TC[({bg1:'lt1',tx1:'dk1',bg2:'lt2',tx2:'dk2'})[A(c,'val')]||A(c,'val')];return v?'#'+v:null};
  const rmap=async p=>{const x=await xmlOf(z,p.replace(/([^/]+)$/,'_rels/$1')+'.rels'),m={};if(x)[...x.getElementsByTagName('Relationship')].forEach(r=>m[A(r,'Id')]={t:A(r,'Type'),g:A(r,'Target')});return m};
  const resolve=(base,tg)=>{const a=base.split('/');a.pop();tg.split('/').forEach(s=>{if(s==='..')a.pop();else if(s!=='.'&&s!=='')a.push(s)});return a.join('/')};
  const BMc={},getImg=async p=>{if(!(p in BMc)){const fl=z.file(p);try{BMc[p]=fl?await createImageBitmap(await fl.async('blob')):null}catch(e){BMc[p]=null}}return BMc[p]};
  const phOf=s=>g1(s,'p:ph'),norm=t=>(t||'body').replace('ctrTitle','title');
  const xfOf=n=>{const x=n&&(ch(ch(n,'p:spPr'),'a:xfrm')||ch(n,'p:xfrm'));if(!x)return null;const o=g1(x,'a:off'),e=g1(x,'a:ext');return o&&e?{x:+A(o,'x'),y:+A(o,'y'),w:+A(e,'cx'),h:+A(e,'cy')}:null};
  const findPh=(D,ph)=>{if(!D||!ph)return null;const idx=A(ph,'idx'),ty=norm(A(ph,'type'));for(const s of D.getElementsByTagName('p:sp')){const p=phOf(s);if(!p)continue;if((idx!=null&&idx===A(p,'idx'))||(idx==null&&ty===norm(A(p,'type'))))return s}return null};
  const ts=(M,kind,lv)=>{const st=g1(M,kind==='title'?'p:titleStyle':kind==='body'?'p:bodyStyle':'p:otherStyle'),l=st&&g1(st,'a:lvl'+(lv+1)+'pPr'),d=l&&ch(l,'a:defRPr');return{algn:A(l,'algn'),sz:A(d,'sz'),b:A(d,'b')==='1',c:clr(ch(d,'a:solidFill')),bu:A(ch(l,'a:buChar'),'char'),marL:A(l,'marL'),ind:A(l,'indent'),f:A(ch(d,'a:latin'),'typeface')}};
  const face=f=>!f?null:f==='+mj-lt'?TF.major:f==='+mn-lt'?TF.minor:f.startsWith('+')?TF.minor:f;
  const out=[],names=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.match(/\d+/)[0]-b.match(/\d+/)[0]);
  for(const sn of names){
    const S=await xmlOf(z,sn),sr=await rmap(sn);let LD=null,MD=null,lr={},lp='';
    for(const k in sr)if(/slideLayout$/.test(sr[k].t)){lp=resolve(sn,sr[k].g);LD=await xmlOf(z,lp);lr=await rmap(lp)}
    let mp='';for(const k in lr)if(/slideMaster$/.test(lr[k].t)){mp=resolve(lp,lr[k].g);MD=await xmlOf(z,mp)}
    const mr=mp?await rmap(mp):{};
    const[cv,cx]=mkc(W,H);cv._mm=[mmW,mmH];
    for(const D of [S,LD,MD]){const bg=g1(D,'p:bg'),c=bg&&clr(ch(ch(bg,'p:bgPr'),'a:solidFill'));if(c){cx.fillStyle=c;cx.fillRect(0,0,W,H);break}}
    const drawText=(tb,ph,x0,y0,w,h,dsz,dc)=>{
      if(!tb)return;const pt=ph?A(ph,'type')||'body':'',kind=!ph?'other':/title/i.test(pt)?'title':pt==='subTitle'?'sub':/^(dt|ftr|sldNum)$/.test(pt)?'oth':'body';
      const bp=ch(tb,'a:bodyPr'),ins=(k,d)=>e2(+(AT(bp,k)||d)),iL=ins('lIns',91440),iR=ins('rIns',91440),iT=ins('tIns',45720),iB=ins('bIns',45720);
      const anchor=A(bp,'anchor')||(kind==='title'?'ctr':'t'),fs=+(A(g1(bp,'a:normAutofit'),'fontScale')||100000)/100000;
      const lays=[...tb.children].filter(c=>c.nodeName==='a:p').map(p=>{
        const pr=ch(p,'a:pPr'),lv=+(A(pr,'lvl')||0),st=ts(MD,kind==='title'?'title':(kind==='body')?'body':'other',lv),noBu=!!ch(pr,'a:buNone')||kind==='sub'||kind==='title'||kind==='other'&&!ch(pr,'a:buChar')||kind==='oth';
        const al=A(pr,'algn')||st.algn||(kind==='title'||kind==='sub'?'ctr':'l'),bu=ch(pr,'a:buChar')?A(ch(pr,'a:buChar'),'char'):(noBu?null:st.bu);
        const marL=e2(+(A(pr,'marL')||st.marL||(bu?342900:0))),indent=e2(+(A(pr,'indent')||st.ind||(bu?-342900:0)));
        const dsz0=dsz||(kind==='title'?44:kind==='sub'?32:kind==='body'?28:18),base=(st.sz?+st.sz/100:dsz0);
        const runs=[];let last=null;
        for(const c of p.children){
          if(c.nodeName==='a:br')runs.push({br:true});
          else if(c.nodeName==='a:r'||c.nodeName==='a:fld'){const rp=ch(c,'a:rPr'),sz=(+(A(rp,'sz')||0)/100||base)*fs,q=(A(rp,'b')==='1')||(A(rp,'b')==null&&st.b),i=A(rp,'i')==='1',col=clr(ch(rp,'a:solidFill'))||dc||st.c||'#000',fn=face(A(ch(rp,'a:latin'),'typeface'))||face(st.f)||TF.minor;
            runs.push({t:(g1(c,'a:t')||{}).textContent||'',f:(i?'italic ':'')+(q?'bold ':'')+(sz*K)+'px '+FF(fn),s:sz*K,c:col,u:A(rp,'u')&&A(rp,'u')!=='none'});last={sz,q,col,fn}}}
        if(!runs.some(r=>r.t&&r.t.trim())&&!runs.some(r=>r.br))runs.push({t:' ',f:(base*K)+'px '+FF(TF.minor),s:base*K});
        const spc=ch(pr,'a:lnSpc'),mu=spc&&g1(spc,'a:spcPct')?+A(g1(spc,'a:spcPct'),'val')/100000:1,bef=ch(pr,'a:spcBef'),aft=ch(pr,'a:spcAft');
        const bf=bef&&g1(bef,'a:spcPts')?+A(g1(bef,'a:spcPts'),'val')/100*K:(kind==='body'?base*K*.2:0),af=aft&&g1(aft,'a:spcPts')?+A(g1(aft,'a:spcPts'),'val')/100*K:0;
        const lines=wrapRuns(cx,runs,Math.max(w-iL-iR-marL,20),bu?0:indent,al),tot=bf+af+lines.reduce((s,L)=>s+L.h*mu,0);
        return{lines,mu,bf,af,marL,indent,ind0:bu?0:indent,bu,tot,last:last||{sz:base,col:'#000',q:false,fn:TF.minor}}});
      const T=lays.reduce((s,l)=>s+l.tot,0);let yy=anchor==='ctr'?y0+(h-T)/2:anchor==='b'?y0+h-T-iB:y0+iT;
      lays.forEach(l=>{yy+=l.bf;l.lines.forEach((L,i)=>{const lh=L.h*l.mu;drawLine(cx,L,x0+iL+l.marL,yy,w-iL-iR-l.marL,i?0:l.ind0,lh);
        if(!i&&l.bu){cx.font=(l.last.sz*K)+'px '+FF(l.last.fn);cx.fillStyle=l.last.col;cx.fillText(l.bu,x0+iL+l.marL+l.indent,yy+(lh-L.h)/2+L.s*.92)}yy+=lh});yy+=l.af})};
    const drawTree=async(D,R,bp,slide)=>{
      const tree=g1(D,'p:spTree');if(!tree)return;
      const each=async n=>{for(const s of n.children){
        if(s.nodeName==='p:sp'){const ph=phOf(s);if(!slide&&ph)continue;let xx=xfOf(s);if(!xx&&ph)xx=xfOf(findPh(LD,ph))||xfOf(findPh(MD,ph));if(!xx)continue;
          const x0=e2(xx.x),y0=e2(xx.y),w=e2(xx.w),h=e2(xx.h),sp=ch(s,'p:spPr'),fill=clr(ch(sp,'a:solidFill')),geom=A(g1(sp,'a:prstGeom'),'prst')||'rect';
          if(fill){cx.fillStyle=fill;if(geom==='ellipse'){cx.beginPath();cx.ellipse(x0+w/2,y0+h/2,w/2,h/2,0,0,7);cx.fill()}else cx.fillRect(x0,y0,w,h)}
          const ln=ch(sp,'a:ln');if(ln&&!ch(ln,'a:noFill')){const lc=clr(ch(ln,'a:solidFill'));if(lc){cx.strokeStyle=lc;cx.lineWidth=Math.max(1,e2(+(A(ln,'w')||12700)));cx.strokeRect(x0,y0,w,h)}}
          drawText(ch(s,'p:txBody'),ph,x0,y0,w,h,undefined,clr(g1(g1(s,'p:style'),'a:fontRef')))}
        else if(s.nodeName==='p:pic'){const xx=xfOf(s),b=g1(s,'a:blip'),r=b&&R[A(b,'r:embed')];if(xx&&r){const im=await getImg(resolve(bp,r.g));if(im)cx.drawImage(im,e2(xx.x),e2(xx.y),e2(xx.w),e2(xx.h))}}
        else if(s.nodeName==='p:graphicFrame'){const xx=xfOf(s),tb=g1(s,'a:tbl');if(xx&&tb){let yy=e2(xx.y);const cols=[...g1(tb,'a:tblGrid').children].map(c=>e2(+A(c,'w')));
          [...tb.children].filter(r=>r.nodeName==='a:tr').forEach(r=>{const rh=e2(+A(r,'h'));let xc=e2(xx.x);[...r.children].filter(c=>c.nodeName==='a:tc').forEach((c,i)=>{const fl=clr(ch(ch(c,'a:tcPr'),'a:solidFill'));if(fl){cx.fillStyle=fl;cx.fillRect(xc,yy,cols[i],rh)}cx.strokeStyle='#8a8a8a';cx.lineWidth=1;cx.strokeRect(xc,yy,cols[i],rh);drawText(ch(c,'a:txBody'),null,xc,yy,cols[i],rh,18);xc+=cols[i]});yy+=rh})}}
        else if(s.nodeName==='p:grpSp')await each(s)}};
      await each(tree)};
    await drawTree(MD,mr,mp,false);await drawTree(LD,lr,lp,false);await drawTree(S,sr,sn,true);
    out.push(cv)}
  return out}

// ======================= bộ dựng trang: XLSX / PDF =======================
async function renderXlsx(f,e,dpi){
  await needX();const wb=e==='csv'?XLSX.read(await f.text(),{type:'string'}):XLSX.read(await f.arrayBuffer(),{type:'array',cellStyles:true}),out=[],K=dpi/96,PWm=297,PHm=210,PW=PWm/25.4*dpi,PH=PHm/25.4*dpi,mg=15/25.4*dpi;
  const grp=(a,lim)=>{const g=[];let cur=[],s=0;a.forEach((v,i)=>{if(cur.length&&s+v>lim){g.push(cur);cur=[];s=0}cur.push(i);s+=v});if(cur.length)g.push(cur);return g};
  for(const n of wb.SheetNames){const ws=wb.Sheets[n];if(!ws['!ref'])continue;const rg=XLSX.utils.decode_range(ws['!ref']),cw=[],rh=[];
    for(let c=rg.s.c;c<=rg.e.c;c++){const m=ws['!cols']&&ws['!cols'][c];cw.push(((m&&(m.wpx||(m.wch&&m.wch*7+5)))||64)*K)}
    for(let r=rg.s.r;r<=rg.e.r;r++){const m=ws['!rows']&&ws['!rows'][r];rh.push(((m&&(m.hpx||(m.hpt&&m.hpt*96/72)))||20)*K)}
    for(const cgi of grp(cw,PW-2*mg))for(const rgi of grp(rh,PH-2*mg-24*K)){const[c,x]=mkc(PW,PH);c._mm=[PWm,PHm];x.fillStyle='#555';x.font=(12*K)+'px Calibri,Arial,sans-serif';x.fillText(n,mg,mg-4*K);let yy=mg+16*K;
      rgi.forEach(ri=>{let xx=mg;cgi.forEach(ci=>{const cell=ws[XLSX.utils.encode_cell({r:rg.s.r+ri,c:rg.s.c+ci})];x.strokeStyle='#bbb';x.lineWidth=1;x.strokeRect(xx,yy,cw[ci],rh[ri]);
        if(cell&&(cell.w!=null||cell.v!=null)){x.save();x.beginPath();x.rect(xx,yy,cw[ci],rh[ri]);x.clip();x.fillStyle='#000';x.font=(11*K)+'px Calibri,Arial,sans-serif';const nm=cell.t==='n';x.textAlign=nm?'right':'left';x.fillText(String(cell.w!=null?cell.w:cell.v),nm?xx+cw[ci]-3*K:xx+3*K,yy+rh[ri]*.7);x.restore()}xx+=cw[ci]});yy+=rh[ri]});out.push(c)}}
  return out}
async function renderPdf(f,dpi){
  await needPdf();const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,out=[],pns=parsePageRange($('pr')?$('pr').value:'',pdf.numPages);
  for(const n of pns){const pg=await pdf.getPage(n),vp=pg.getViewport({scale:dpi/72}),[c,x]=mkc(vp.width,vp.height);c._mm=[vp.width/dpi*25.4,vp.height/dpi*25.4];
    await pg.render({canvasContext:x,viewport:vp}).promise;out.push(c)}
  return out}
async function renderDoc(d,dpi){
  const e=d.e;if(e==='docx')return renderDocx(d.file,dpi);if(e==='pptx')return renderPptx(d.file,dpi);if(e==='pdf')return renderPdf(d.file,dpi);
  if(e==='xlsx'||e==='xls'||e==='csv')return renderXlsx(d.file,e,dpi);
  const cs=textPages(flat(d.bl),210,297),w2=Math.round(210/25.4*dpi);return cs.map(c=>{let o=c;if(Math.abs(c.width-w2)>2){const[n,x]=mkc(w2,c.height*w2/c.width);x.imageSmoothingQuality='high';x.drawImage(c,0,0,n.width,n.height);c.width=0;o=n}o._mm=[210,297];return o})}
async function pmOf(d){
  if(d.pm)return d.pm;let m=[210,297];
  try{if(d.e==='pdf'){await needPdf();const v=(await (await pdfjsLib.getDocument({data:await d.file.arrayBuffer()}).promise).getPage(1)).getViewport({scale:1});m=[v.width/72*25.4,v.height/72*25.4]}
    else if(d.e==='pptx'){const z=await JSZip.loadAsync(await d.file.arrayBuffer()),s=/<p:sldSz[^>]*cx="(\d+)"[^>]*cy="(\d+)"/.exec(await z.file('ppt/presentation.xml').async('string'));if(s)m=[+s[1]/36000,+s[2]/36000]}
    else if(d.e==='docx'){const z=await JSZip.loadAsync(await d.file.arrayBuffer()),s=/<w:pgSz[^>]*w:w="(\d+)"[^>]*w:h="(\d+)"/.exec(await z.file('word/document.xml').async('string'));if(s)m=[+s[1]/1440*25.4,+s[2]/1440*25.4]}
    else if(/^(xlsx|xls|csv)$/.test(d.e))m=[297,210]}catch(e){}
  return d.pm=m}

// ======================= xuất ảnh JPG / PNG =======================
const crcT=(()=>{const a=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;a[n]=c>>>0}return a})();
const crc32=b=>{let c=~0;for(const v of b)c=crcT[(c^v)&255]^(c>>>8);return ~c>>>0};
async function setDpi(blob,fmt,dpi){
  if(fmt==='webp')return blob;
  const b=new Uint8Array(await blob.arrayBuffer());
  if(fmt==='jpg'){if(b[2]===0xFF&&b[3]===0xE0&&b[6]===0x4A){b[13]=1;b[14]=dpi>>8;b[15]=dpi&255;b[16]=dpi>>8;b[17]=dpi&255}return new Blob([b],{type:'image/jpeg'})}
  const ppm=Math.round(dpi/.0254),c=new Uint8Array(21),dv=new DataView(c.buffer);dv.setUint32(0,9);c.set([0x70,0x48,0x59,0x73],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);c[16]=1;dv.setUint32(17,crc32(c.subarray(4,17)));
  const o=new Uint8Array(b.length+21);o.set(b.subarray(0,33));o.set(c,33);o.set(b.subarray(33),54);return new Blob([o],{type:'image/png'})}
const imgOpts=()=>({fmt:$('ifm').value,dpi:+$('idp').value||200,w:Math.max(0,+$('iwd').value||0),q:+$('iqt').value/100,gray:$('icl').value==='g'});
async function exportImages(act,O){
  const st=$('st'),pi=$('pi'),files=[],ext=O.fmt==='png'?'png':O.fmt==='webp'?'webp':'jpg',mime=O.fmt==='png'?'image/png':O.fmt==='webp'?'image/webp':'image/jpeg',used={},pad=n=>String(n).padStart(3,'0'),base=($('fn').value.trim()||'Swiftly Convert').replace(/[\\/:*?"<>|]/g,'_');
  const uname=n=>{let k=n,i=1;while(used[k])k=n+'_'+(++i);used[k]=1;return k};let cnt=0;
  const fin=async(c,name)=>{let cv=c;
    if(O.w&&cv.width!==O.w){const[n,x]=mkc(O.w,cv.height*O.w/cv.width);x.imageSmoothingQuality='high';x.drawImage(cv,0,0,n.width,n.height);cv.width=0;cv=n}
    if(O.gray){const x=cv.getContext('2d'),im=x.getImageData(0,0,cv.width,cv.height),d=im.data;for(let i=0;i<d.length;i+=4){const g=.299*d[i]+.587*d[i+1]+.114*d[i+2];d[i]=d[i+1]=d[i+2]=g}x.putImageData(im,0,0)}
    const eff=O.w?O.dpi:O.dpi,b=await setDpi(await toBl(cv,mime,O.q),O.fmt,eff);cv.width=0;files.push([uname(name)+'.'+ext,b]);cnt++;st.textContent=t('Đang xuất ảnh {0}/{1}…',cnt,'…');await tick()};
  for(const d of act){st.textContent=t('Đang dựng trang {0}…',d.name);await tick();const cs=await renderDoc(d,O.dpi),b00=d.name.replace(/\.[^.]+$/,''),b0=act.filter(x=>x.name.replace(/\.[^.]+$/,'')===b00).length>1?b00+'_'+d.e:b00;for(let i=0;i<cs.length;i++)await fin(cs[i],cs.length>1?b0+'_'+pad(i+1):b0)}
  for(const it of items){const odd=it.rot%180!==0,W0=odd?it.h:it.w,H0=odd?it.w:it.h,[c,x]=mkc(W0,H0);x.translate(W0/2,H0/2);x.rotate(it.rot*Math.PI/180);x.drawImage(it.img,-it.w/2,-it.h/2,it.w,it.h);await fin(c,it.name.replace(/\.[^.]+$/,''))}
  if(files.length===1)return[files[0]];
  st.textContent=t('Đang đóng gói ảnh (.zip)…');const z=new JSZip();files.forEach(([n,b])=>z.file(n,b));
  return[[base+'_images.zip',await z.generateAsync({type:'blob',compression:'STORE'})]]}
async function updInfo(){
  try{const O=imgOpts(),n=docs.length+items.length;let wmm=210,hmm=297,src=t('Trang A4 mặc định'),w0=0,h0=0;
    if(docs[0]){const m=await pmOf(docs[0]);wmm=m[0];hmm=m[1];src=docs[0].name}else if(items[0]){w0=items[0].w;h0=items[0].h;src=items[0].name}
    const ar=w0?h0/w0:hmm/wmm,wpx=O.w||w0||Math.round(wmm/25.4*O.dpi),hpx=O.w?Math.round(O.w*ar):(h0||Math.round(hmm/25.4*O.dpi));
    const est=O.fmt==='jpg'?wpx*hpx*(.05+.2*Math.pow(O.q,3)):O.fmt==='webp'?wpx*hpx*(.032+.12*Math.pow(O.q,3)):wpx*hpx*.1,sz=est>1048576?(est/1048576).toFixed(1)+' MB':Math.round(est/1024)+' KB';
    const row=(a,b)=>'<div class="r"><span>'+a+'</span><span>'+b+'</span></div>';
    $('ii').innerHTML=row(t('Nguồn mẫu'),esc(src))+row(t('Số tệp nguồn'),n)+(docs[0]?row(t('Kích thước trang'),Math.round(wmm)+' × '+Math.round(hmm)+' mm'):'')+row(t('Kích thước ảnh'),wpx+' × '+hpx+' px')+row(t('Megapixel'),(wpx*hpx/1e6).toFixed(2)+' MP')+row(t('Độ phân giải'),O.w&&!docs[0]?t('theo chiều rộng tùy chỉnh'):O.dpi+' DPI')+row(t('Định dạng'),O.fmt==='png'?'PNG · '+t('Nén không mất dữ liệu'):O.fmt.toUpperCase()+' · '+t('Chất lượng {0}%',Math.round(O.q*100)))+row(t('Dung lượng ước tính (mỗi ảnh)'),'≈ '+sz)+(n?'':'<div class="warn">'+t('Hãy thêm ảnh hoặc tài liệu trước khi chuyển đổi.')+'</div>');
    $('ig').disabled=!n}catch(e){}}
let prevFt='docx';
$('ft').addEventListener('change',()=>{const v=$('ft').value;if(v==='jpg'||v==='png'||v==='webp'){$('ifm').value=v;ddr($('ifm'));$('ibx').style.display='';updInfo();openM('ovi')}else{prevFt=v;$('ibx').style.display='none'}});
$('ib').onclick=()=>{updInfo();openM('ovi')};
['ifm','idp','icl'].forEach(i=>$(i).addEventListener('change',()=>{if(i==='ifm'){$('ft').value=$('ifm').value;ddr($('ft'))}updInfo()}));
$('iwd').oninput=updInfo;$('iqt').oninput=()=>{$('iqv').textContent=$('iqt').value;updInfo()};
$('ix').onclick=()=>{closeM('ovi');$('ft').value=prevFt;ddr($('ft'));$('ibx').style.display='none'};
$('ig').onclick=()=>{closeM('ovi');$('go').click()};

// ======================= sao chép / nén file cùng định dạng =======================
async function shrinkZip(file){
  const z=await JSZip.loadAsync(await file.arrayBuffer());
  for(const n of Object.keys(z.files)){if(!/\/media\/[^/]+\.(jpe?g|png)$/i.test(n))continue;
    const buf=await z.file(n).async('arraybuffer'),isP=/png$/i.test(n);let bm;try{bm=await createImageBitmap(new Blob([buf]))}catch(e){continue}
    const k=Math.min(1,1600/Math.max(bm.width,bm.height));if(isP&&k===1)continue;
    const[c,x]=mkc(bm.width*k,bm.height*k);if(isP)x.clearRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
    const nb=await (await toBl(c,isP?'image/png':'image/jpeg',.72)).arrayBuffer();c.width=0;if(nb.byteLength<buf.byteLength)z.file(n,nb)}
  return z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:9},mimeType:file.type||'application/octet-stream'})}
async function shrinkPdf(file){
  await need(()=>window.PDFLib,['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'],'Không tải được thư viện nén PDF. Kiểm tra mạng rồi thử lại.');
  const{PDFDocument,PDFName,PDFRawStream,PDFNumber}=PDFLib,doc=await PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true,updateMetadata:false}),nm=s=>PDFName.of(s);
  for(const[ref,o]of doc.context.enumerateIndirectObjects()){
    if(!(o instanceof PDFRawStream))continue;const d=o.dict;
    if(String(d.get(nm('Subtype')))!=='/Image'||String(d.get(nm('Filter')))!=='/DCTDecode')continue;
    const cs=String(d.get(nm('ColorSpace')));if(cs!=='/DeviceRGB'&&cs!=='/DeviceGray')continue;
    const bytes=o.contents,bm=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'})).catch(()=>null);if(!bm)continue;
    const k=Math.min(1,1600/Math.max(bm.width,bm.height)),[c,x]=mkc(bm.width*k,bm.height*k);x.drawImage(bm,0,0,c.width,c.height);
    const nb=new Uint8Array(await (await toBl(c,'image/jpeg',.7)).arrayBuffer());
    if(nb.length<bytes.length*.9){const nd=d.clone();nd.set(nm('Width'),PDFNumber.of(c.width));nd.set(nm('Height'),PDFNumber.of(c.height));nd.set(nm('ColorSpace'),nm('DeviceRGB'));nd.delete(nm('Decode'));doc.context.assign(ref,PDFRawStream.of(nd,nb))}
    c.width=0}
  return new Blob([await doc.save({useObjectStreams:true})],{type:'application/pdf'})}
async function slicePdf(file,rangeStr){
  await need(()=>window.PDFLib,['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'],'Không tải được thư viện nén PDF. Kiểm tra mạng rồi thử lại.');
  const {PDFDocument}=PDFLib,src=await PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true,updateMetadata:false});
  const pns=parsePageRange(rangeStr,src.getPageCount()),dst=await PDFDocument.create();
  const copied=await dst.copyPages(src,pns.map(n=>n-1));copied.forEach(p=>dst.addPage(p));
  return new Blob([await dst.save({useObjectStreams:true})],{type:'application/pdf'});
}
async function keepFile(d,sm){
  const pr=$('pr')?$('pr').value.trim():'';
  if(d.e==='pdf'&&pr){
    try{let b=await slicePdf(d.file,pr);if(sm){const s=await shrinkPdf(b);if(s.size<b.size)b=s}return b}catch(e){console.warn(e);return d.file}
  }
  if(!sm)return d.file;
  try{let b;if(/^(docx|pptx|xlsx)$/.test(d.e))b=await shrinkZip(d.file);else if(d.e==='pdf')b=await shrinkPdf(d.file);else return d.file;return b.size<d.file.size?b:d.file}catch(e){console.warn(e);return d.file}}

function makePdf(pg){
  if(!window.jspdf)throw new Error(t('Không tải được thư viện PDF, hãy kiểm tra mạng rồi thử lại'));
  const {jsPDF}=window.jspdf;let d=null;
  pg.forEach(p=>{const o=p.land?'l':'p',f=[Math.min(p.pw,p.ph),Math.max(p.pw,p.ph)];
    if(!d)d=new jsPDF({unit:'mm',format:f,orientation:o,compress:true});else d.addPage(f,o);
    d.addImage(new Uint8Array(p.buf),'JPEG',p.x,p.y,p.w,p.h,undefined,'NONE');});
  return d.output('blob');
}
async function saveFile(n,b){
  const st=$('st');let dls=null;
  try{dls=window.claude?await claude.use('downloads'):null}catch(e){}
  if(dls){try{await dls.save({filename:n,data:b});st.textContent=t('Đã tải {0} về máy.',n)}catch(e){st.textContent=e.code==='declined'?t('Bạn đã hủy tải file, bấm lại nút để tải.'):t('Không tải được: ')+(e.message||e.code)}}
  else{const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}}
function showDl(res){
  const dl=$('dl');dl.innerHTML='';
  res.forEach(([n,b])=>{const bt=document.createElement('button');bt.className='pri';bt.textContent=t('⬇ Tải {0} ({1} MB)',n,(b.size/1048576).toFixed(2));bt.onclick=()=>saveFile(n,b);dl.appendChild(bt)});
  const tot=res.reduce((a,r)=>a+r[1].size,0);$('st').textContent=t('Hoàn tất {0} file. Bấm nút bên dưới để tải về máy.',res.length)+(tot>15728640&&!$('sm').checked?t(' File khá nặng, hãy tick "Giảm dung lượng file" rồi chuyển đổi lại để nhẹ hơn.'):'');
}

async function one(f,act){
  const st=$('st'),pi=$('pi');
  if(f==='jpg'||f==='png'||f==='webp')return exportImages(act,Object.assign(imgOpts(),{fmt:f}));
  const NI=/^(docx|pdf|pptx)$/.test(f),bak=items,vis=[];
  try{
    const rdpi=({1:220,2:160,3:110,4:250})[$('q').value]||160,visual=NI&&$('md').value==='v',vdocs=visual?act.filter(d=>!/^(txt|md)$/.test(d.e)):[];
    for(const d of vdocs){st.textContent=t('Đang dựng trang {0}…',d.name);await tick();const cs=await renderDoc(d,rdpi);cs.forEach((c,i)=>vis.push({id:0,name:d.name+' #'+(i+1),img:c,w:c.width,h:c.height,rot:0,mm:[Math.min(...c._mm),Math.max(...c._mm)]}))}
    items=[...vis,...bak];
    const [PW,PH]=PAGES[$('pg').value],orient=$('or').value,m=Math.max(0,+$('mg').value||0),
          vAlign=$('va').value==='center',Q=($('sm').checked?QO:QS)[$('q').value];
    const zip=new JSZip(),rels=[],body=[],pages=[],tp=[],bl=allBl(NI?act.filter(d=>!vdocs.includes(d)):act),F=[f];
    if(!bl.length&&!NI)throw new Error(t('Excel và TXT chỉ xuất được chữ. Hãy thêm tài liệu, hoặc chọn Word / PDF / PowerPoint để xuất ảnh.'));
    if(bl.length){
      const ts='<w:sectPr><w:pgSz w:w="'+mm2tw(PW)+'" w:h="'+mm2tw(PH)+'"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
      body.push(docxBody(bl));body.push(items.length?'<w:p><w:pPr>'+ts+'</w:pPr></w:p>':ts);
      if(F.includes('pdf')){st.textContent=t('Đang dàn trang văn bản…');await new Promise(r=>setTimeout(r,20));
        for(const c of textPages(flat(bl),PW,PH)){const jb=await (await toBlob(c,.92)).arrayBuffer();tp.push({buf:jb,land:false,pw:PW,ph:PH,w:PW,h:PH,x:0,y:0});c.width=c.height=0}}
    }
    for(let i=0;i<(NI?items.length:0);i++){
      const it=items[i],odd=it.rot%180!==0,[PWi,PHi]=it.mm||[PW,PH];
      const ow=odd?it.h:it.w,oh=odd?it.w:it.h,ld=orient==='l'||(orient==='auto'&&ow>oh),ppw=ld?PHi:PWi,pph=ld?PWi:PHi,fit=Math.max(Math.min((ppw-2*m)/ow,(pph-2*m)/oh)*.995,.001),kt=Q.dpi?fit/25.4*Q.dpi:Infinity;
      let iw=it.w,ih=it.h,k=1,src=it.img;
      const long=Math.max(iw,ih);
      k=(Q.en&&!it.mm)?Math.min(kt,+$('up').value,6000/long):Math.min(1,kt,Q.max?Q.max/long:1);
      iw=Math.round(iw*k);ih=Math.round(ih*k);
      
      {const f=k;
        if(f>1){iw=Math.round(it.w*f);ih=Math.round(it.h*f);src=scaleTo(it.img,it.w,it.h,iw,ih)}}
      const W=odd?ih:iw,H=odd?iw:ih;
      const c=document.createElement('canvas');c.width=W;c.height=H;
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
      x.translate(W/2,H/2);x.rotate(it.rot*Math.PI/180);x.drawImage(src,-iw/2,-ih/2,iw,ih);
      if(Q.en){st.textContent=t('Đang cải thiện ảnh {0}/{1} (có thể mất vài giây)…',i+1,items.length);await new Promise(r=>setTimeout(r,20));x.setTransform(1,0,0,1,0,0);enhance(c)}
      const blob=await toBlob(c,Q.q);
      const jb=await blob.arrayBuffer();zip.file('word/media/img'+(i+1)+'.jpg',jb.slice(0));
      c.width=c.height=0;
      rels.push('<Relationship Id="rId'+(i+10)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/img'+(i+1)+'.jpg"/>');

      let land=orient==='l'||(orient==='auto'&&W>H);
      const pw=land?PHi:PWi,ph=land?PWi:PHi;
      const cw=Math.max(pw-2*m,1),ch=Math.max(ph-2*m,1);
      const s=Math.min(cw/W,ch/H)*0.995;
      const ex=mm2emu(W*s),ey=mm2emu(H*s);
      const sect='<w:sectPr><w:pgSz w:w="'+mm2tw(pw)+'" w:h="'+mm2tw(ph)+'"'+(land?' w:orient="landscape"':'')+'/><w:pgMar w:top="'+mm2tw(m)+'" w:right="'+mm2tw(m)+'" w:bottom="'+mm2tw(m)+'" w:left="'+mm2tw(m)+'" w:header="0" w:footer="0" w:gutter="0"/>'+(vAlign?'<w:vAlign w:val="center"/>':'')+'</w:sectPr>';
      const p='<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>'+(i<items.length-1?sect:'')+'</w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+ex+'" cy="'+ey+'"/><wp:docPr id="'+(i+1)+'" name="'+esc(it.name)+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+(i+1)+'" name="img'+(i+1)+'.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId'+(i+10)+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+ex+'" cy="'+ey+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
      body.push(p);pages.push({buf:jb,land,pw,ph,w:W*s,h:H*s,x:m+(cw-W*s)/2,y:vAlign?m+(ch-H*s)/2:m});
      if(i===items.length-1)body.push(sect);
      pi.style.width=((i+1)/items.length*95)+'%';
      st.textContent=t('Đang xử lý ảnh {0}/{1}…',i+1,items.length);
      await new Promise(r=>setTimeout(r));
    }
    const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    zip.file('[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/_rels/document.xml.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>');
    zip.file('word/document.xml',X+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body.join('')+'</w:body></w:document>');
    const base=($('fn').value.trim()||'Swiftly Convert').replace(/[\\/:*?"<>|]/g,'_'),res=[];
    if(F.includes('docx')){
      st.textContent=t('Đang đóng gói file Word…');
      res.push([base+'.docx',await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:1}})]);
    }
    if(F.includes('pdf')){
      st.textContent=t('Đang tạo file PDF…');await new Promise(r=>setTimeout(r));
      res.push([base+'.pdf',makePdf([...tp,...pages])]);
    }
    if(F.includes('pptx')){
      st.textContent=t('Đang tạo file PowerPoint…');await new Promise(r=>setTimeout(r));
      res.push([base+'.pptx',await makePptx(flat(bl),pages,base)]);
    }
    if(F.includes('xlsx')){st.textContent=t('Đang tạo file Excel…');await new Promise(r=>setTimeout(r));res.push([base+'.xlsx',await makeXlsx(bl)])}
    if(F.includes('txt')){res.push([base+'.txt',makeTxt(bl)])}
    return res;
  }finally{items=bak;vis.forEach(v=>{v.img.width=0})}
}
$('go').onclick=async()=>{
  const btn=$('go'),st=$('st'),pb=$('pb'),pi=$('pi');
  btn.disabled=true;pb.style.display='block';pi.style.width='0';st.textContent=t('Đang xử lý…');$('dl').innerHTML='';
  try{
    const Fs=FM[$('ft').value],sm=$('sm').checked,pr=$('pr')?$('pr').value.trim():'',res=[],same=docs.filter(d=>Fs.some(f=>sameFmt(d.e,f)));
    const warnSame=same.filter(d=>!(d.e==='pdf'&&pr));
    if(warnSame.length&&!await confirmSame(warnSame.map(d=>d.name))){docs=docs.filter(d=>!warnSame.includes(d));renderDocs();pb.style.display='none';st.textContent=t('Đã xóa các tệp cùng định dạng khỏi danh sách và không thực hiện chuyển đổi.');return}
    for(const d of same){const isSplit=d.e==='pdf'&&pr;st.textContent=t(isSplit?'Đang tách trang {0}…':(sm?'Đang nén {0}…':'Đang sao chép {0}…'),d.name);await tick();res.push([isSplit?d.name.replace(/\.pdf$/i,'')+'_pages.pdf':d.name,await keepFile(d,sm)])}
    for(const f of Fs){const act=docs.filter(d=>!sameFmt(d.e,f));if(!act.length&&!items.length)continue;res.push(...await one(f,act))}
    if(!res.length)throw new Error(t('Không có nội dung để chuyển đổi.'));
    pi.style.width='100%';showDl(res)
  }catch(e){st.textContent=t('Có lỗi xảy ra: ')+e.message}
  finally{upd()}
};

(()=>{
const BG={
  def:'assets/backgrounds/default-4k.webp',
  dark:'assets/backgrounds/dark-4k.webp',
  hot:'assets/backgrounds/hot-4k.webp',
  cool:'assets/backgrounds/cool-4k.webp'
};
const R=document.documentElement,bgImg=document.getElementById('bg-img'),bgFx=document.getElementById('bg-fx');
const sysMq=matchMedia('(prefers-color-scheme: dark)');
if(sysMq.addEventListener)sysMq.addEventListener('change',e=>{R.dataset.sys=e.matches?'dark':'light'});
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const fxCtx=bgFx?bgFx.getContext('2d'):null;
let fxMode='def',fxW=0,fxH=0,fxDpr=1,fxItems=[],fxShoot=null,fxRaf=0,fxLast=0,motionOn=!reduceMotion.matches;
function fxResize(){
  if(!bgFx||!fxCtx)return;
  fxDpr=Math.min(window.devicePixelRatio||1,1.5);
  fxW=window.innerWidth;fxH=window.innerHeight;
  bgFx.width=Math.round(fxW*fxDpr);bgFx.height=Math.round(fxH*fxDpr);
  fxCtx.setTransform(fxDpr,0,0,fxDpr,0,0);
}
function fxSeed(mode){
  fxMode=mode;fxItems=[];fxShoot=null;
  const area=Math.max(1,(fxW*fxH)/1400000);
  if(mode==='hot'){
    const n=Math.round(Math.min(85,Math.max(38,62*area)));
    for(let i=0;i<n;i++)fxItems.push({x:Math.random()*fxW,y:Math.random()*fxH,r:1+Math.random()*3.2,vy:22+Math.random()*58,vx:(Math.random()-.5)*18,ph:Math.random()*6.28,a:.35+Math.random()*.65,hue:18+Math.random()*34});
  }else if(mode==='cool'){
    const n=Math.round(Math.min(80,Math.max(36,58*area)));
    for(let i=0;i<n;i++)fxItems.push({x:Math.random()*fxW,y:Math.random()*fxH,r:1+Math.random()*2.8,vy:14+Math.random()*34,vx:(Math.random()-.5)*16,ph:Math.random()*6.28,a:.3+Math.random()*.65,cyan:Math.random()>.45});
  }else if(mode==='dark'){
    const n=Math.round(Math.min(95,Math.max(45,72*area)));
    for(let i=0;i<n;i++)fxItems.push({x:Math.random()*fxW,y:Math.random()*fxH,r:.6+Math.random()*1.9,sp:.6+Math.random()*2.2,ph:Math.random()*6.28,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*3,gold:Math.random()>.72});
  }else{
    const n=Math.round(Math.min(34,Math.max(16,24*area)));
    for(let i=0;i<n;i++)fxItems.push({x:Math.random()*fxW,y:Math.random()*fxH,r:10+Math.random()*34,vx:(Math.random()-.5)*12,vy:-4-Math.random()*12,ph:Math.random()*6.28,a:.07+Math.random()*.14});
  }
}
function fxFrame(now){
  fxRaf=requestAnimationFrame(fxFrame);
  if(document.hidden||!fxCtx||reduceMotion.matches||!motionOn)return;
  const dt=Math.min(.05,fxLast?(now-fxLast)/1000:.016);fxLast=now;
  fxCtx.clearRect(0,0,fxW,fxH);
  const tSec=now*.001;
  if(fxMode==='hot'){
    for(const p of fxItems){
      p.y-=p.vy*dt;p.x+=(p.vx+Math.sin(tSec*1.8+p.ph)*16)*dt;
      if(p.y<-12){p.y=fxH+12;p.x=Math.random()*fxW}
      if(p.x<-12)p.x=fxW+12;if(p.x>fxW+12)p.x=-12;
      const flick=.65+.35*Math.sin(tSec*6+p.ph);
      const g=fxCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3.4);
      g.addColorStop(0,'hsla('+p.hue+',100%,80%,'+(p.a*flick)+')');
      g.addColorStop(.45,'hsla('+(p.hue-10)+',100%,55%,'+(p.a*.55*flick)+')');
      g.addColorStop(1,'hsla(12,100%,45%,0)');
      fxCtx.fillStyle=g;fxCtx.beginPath();fxCtx.arc(p.x,p.y,p.r*3.4,0,6.283);fxCtx.fill();
    }
  }else if(fxMode==='cool'){
    for(let b=0;b<2;b++){
      const bx=fxW*(.28+b*.42+Math.sin(tSec*.22+b*2)*.08),by=fxH*.16;
      const g=fxCtx.createRadialGradient(bx,by,10,bx,by,fxW*.36);
      g.addColorStop(0,b?'rgba(167,139,250,.11)':'rgba(92,225,255,.13)');
      g.addColorStop(1,'rgba(7,11,37,0)');
      fxCtx.fillStyle=g;fxCtx.fillRect(0,0,fxW,fxH*.65);
    }
    for(const p of fxItems){
      p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(tSec*1.1+p.ph)*18)*dt;
      if(p.y>fxH+10){p.y=-10;p.x=Math.random()*fxW}
      if(p.x<-10)p.x=fxW+10;if(p.x>fxW+10)p.x=-10;
      const tw=.55+.45*Math.sin(tSec*2.5+p.ph);
      fxCtx.fillStyle=p.cyan?'rgba(165,243,252,'+(p.a*tw)+')':'rgba(238,242,255,'+(p.a*tw)+')';
      fxCtx.beginPath();fxCtx.arc(p.x,p.y,p.r,0,6.283);fxCtx.fill();
    }
  }else if(fxMode==='dark'){
    for(const p of fxItems){
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.x<0)p.x=fxW;if(p.x>fxW)p.x=0;if(p.y<0)p.y=fxH;if(p.y>fxH)p.y=0;
      const tw=.25+.75*(.5+.5*Math.sin(tSec*p.sp+p.ph));
      fxCtx.fillStyle=p.gold?'rgba(251,191,36,'+(tw*.85)+')':'rgba(244,244,245,'+(tw*.75)+')';
      fxCtx.beginPath();fxCtx.arc(p.x,p.y,p.r,0,6.283);fxCtx.fill();
    }
    if(!fxShoot&&Math.random()<.0045){
      fxShoot={x:fxW*(.15+Math.random()*.75),y:fxH*(.05+Math.random()*.35),vx:-260-Math.random()*180,vy:120+Math.random()*90,life:1};
    }
    if(fxShoot){
      fxShoot.x+=fxShoot.vx*dt;fxShoot.y+=fxShoot.vy*dt;fxShoot.life-=dt*1.35;
      if(fxShoot.life<=0)fxShoot=null;
      else{
        const g=fxCtx.createLinearGradient(fxShoot.x,fxShoot.y,fxShoot.x-fxShoot.vx*.18,fxShoot.y-fxShoot.vy*.18);
        g.addColorStop(0,'rgba(255,245,215,'+(fxShoot.life*.9)+')');
        g.addColorStop(1,'rgba(255,245,215,0)');
        fxCtx.strokeStyle=g;fxCtx.lineWidth=1.8;fxCtx.beginPath();
        fxCtx.moveTo(fxShoot.x,fxShoot.y);fxCtx.lineTo(fxShoot.x-fxShoot.vx*.18,fxShoot.y-fxShoot.vy*.18);fxCtx.stroke();
      }
    }
  }else{
    const darkSys=R.dataset.sys==='dark';
    for(const p of fxItems){
      p.x+=(p.vx+Math.sin(tSec*.5+p.ph)*6)*dt;p.y+=p.vy*dt;
      if(p.y<-p.r*2){p.y=fxH+p.r*2;p.x=Math.random()*fxW}
      if(p.x<-p.r*2)p.x=fxW+p.r*2;if(p.x>fxW+p.r*2)p.x=-p.r*2;
      const g=fxCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      if(darkSys){g.addColorStop(0,'rgba(125,180,255,'+(p.a*1.1)+')');g.addColorStop(1,'rgba(91,140,255,0)')}
      else{g.addColorStop(0,'rgba(255,255,255,'+(p.a*2.2)+')');g.addColorStop(.55,'rgba(147,197,253,'+(p.a*.9)+')');g.addColorStop(1,'rgba(147,197,253,0)')}
      fxCtx.fillStyle=g;fxCtx.beginPath();fxCtx.arc(p.x,p.y,p.r,0,6.283);fxCtx.fill();
    }
  }
}
fxResize();
window.addEventListener('resize',()=>{fxResize();fxSeed(fxMode)});
if(fxCtx&&!reduceMotion.matches)fxRaf=requestAnimationFrame(fxFrame);
function dd(sel,label){
  const w=document.createElement('div'),b=document.createElement('button'),ul=document.createElement('ul');
  w.className='dd';b.type='button';b.className='dt';b.setAttribute('aria-haspopup','listbox');ul.className='mn';ul.setAttribute('role','listbox');
  sel.hidden=true;sel.after(w);w.append(b,ul);
  const host=()=>w.closest('.card,.top'),
  mark=()=>{[...ul.children].forEach((li,i)=>li.setAttribute('aria-selected',i===sel.selectedIndex));b.textContent=typeof label==='function'?label():(label||sel.options[sel.selectedIndex].text)},
  close=()=>{w.classList.remove('open');b.setAttribute('aria-expanded','false');setTimeout(()=>{const h=host();if(h&&!w.classList.contains('open'))h.classList.remove('up')},240)},
  open=()=>{document.querySelectorAll('.dd.open').forEach(d=>d._c());w.classList.add('open');b.setAttribute('aria-expanded','true');if(w.closest('.md')){const r=b.getBoundingClientRect();Object.assign(ul.style,{position:'fixed',left:r.left+'px',top:(r.bottom+6)+'px',width:r.width+'px',right:'auto'})}const h=host();if(h)h.classList.add('up')};
  w._c=close;w._r=()=>{[...ul.children].forEach((li,i)=>{li.textContent=sel.options[i].text});mark()};
  [...sel.options].forEach((o,i)=>{const li=document.createElement('li');li.textContent=o.text;li.setAttribute('role','option');
    li.onclick=e=>{e.stopPropagation();sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));mark();close()};ul.append(li)});
  b.onclick=e=>{e.stopPropagation();w.classList.contains('open')?close():open()};
  mark();
}
document.addEventListener('click',()=>document.querySelectorAll('.dd.open').forEach(d=>d._c()));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.dd.open').forEach(d=>d._c())});
let bgTimer=0;
function setTh(t,immediate){
  const valid=BG[t]?t:'def';
  R.dataset.th=valid;
  try{localStorage.setItem('sca_theme',valid)}catch(e){}
  fxSeed(valid);
  clearTimeout(bgTimer);
  const u=BG[valid];
  if(immediate){bgImg.style.backgroundImage='url('+u+')';bgImg.style.opacity=1;return}
  bgImg.style.opacity=0;
  bgTimer=setTimeout(()=>{bgImg.style.backgroundImage='url('+u+')';bgImg.style.opacity=1},260);
}
const th=document.getElementById('th');
let initTh='def';
try{const saved=localStorage.getItem('sca_theme');if(saved&&BG[saved])initTh=saved}catch(e){}
th.value=initTh;
th.onchange=()=>setTh(th.value);
document.querySelectorAll('select').forEach(s=>dd(s,s.id==='th'?()=>t('🎨 Đổi giao diện'):''));
setTh(initTh,true);
setTimeout(()=>Object.values(BG).forEach(u=>{new Image().src=u}),1200);
applyLang();render();renderDocs();
const mb=document.getElementById('mb'),hb=document.getElementById('hb'),wns=document.getElementById('wns');
try{const sm=localStorage.getItem('sca_motion');if(sm==='off')motionOn=false;else if(sm==='on')motionOn=true}catch(e){}
function applyMotion(){
  R.dataset.motion=motionOn?'on':'off';
  if(mb){mb.setAttribute('aria-pressed',String(motionOn));mb.textContent=t(motionOn?'✨ Nền động':'⏸ Tắt động')}
  if(wns&&wns.nextElementSibling)wns.nextElementSibling.textContent=t('Không hiện lại lần sau');
  if(!motionOn&&fxCtx)fxCtx.clearRect(0,0,fxW,fxH);
}
if(mb)mb.onclick=()=>{motionOn=!motionOn;try{localStorage.setItem('sca_motion',motionOn?'on':'off')}catch(e){}applyMotion()};
if(hb)hb.onclick=()=>openM('ovw');
applyMotion();
const lgSel=document.getElementById('lg');
if(lgSel)lgSel.addEventListener('change',()=>applyMotion());
let hideWel=false;
try{hideWel=localStorage.getItem('sca_hide_welcome')==='1'}catch(e){}
if(wns)wns.checked=hideWel;
document.getElementById('wc').onclick=()=>{
  if(wns){try{localStorage.setItem('sca_hide_welcome',wns.checked?'1':'0')}catch(e){}}
  closeM('ovw');
};
if(!hideWel)setTimeout(()=>openM('ovw'),220);
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
})();
