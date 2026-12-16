// Đào Sâu: logic game và hiệu ứng.
// Cần: js/data.js (TIERS, BANK), canvas-confetti (pháo giấy, tải từ CDN hoặc lib/), ảnh trong assets/emoji/.
{
const TIERS=window.TIERS,BANK=window.BANK,TIME=25;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- So khớp đáp án ----------
const norm=s=>s.replace(/['’`]/g,'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/c\+\+/g,'cpp').replace(/c#/g,'csharp').replace(/f#/g,'fsharp').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const base=s=>s.replace(/['’`]/g,'').toLowerCase().normalize('NFC').replace(/c\+\+/g,'cpp').replace(/c#/g,'csharp').replace(/f#/g,'fsharp').replace(/[^\p{L}0-9 ]/gu,' ').replace(/\s+/g,' ').trim();
const plain=s=>!/[^a-z0-9 ]/.test(base(s));
const PREX=['con','cái','quả','trái','món','cây','hoa','tỉnh','thành phố','tp','nước','nghề','ngành','màu','đàn','chim','cầu','cá','bánh','rau','củ','ngôn ngữ','sao','xe','tàu','đồ','bộ phận','sông','thủ đô','phim','bộ phim','ca sĩ','nhóm','nhóm nhạc','ban nhạc','nhạc','khí','số','hình','môn','ngày','lễ','tết','app','ứng dụng','hãng','nhà','anh','tiếng','chất','đá','ngọc','hạt','núi','dãy núi','dãy','đỉnh','lễ hội','hội','bệnh','clb','câu lạc bộ','đội','diễn viên','cầu thủ','game','trò chơi','loạt phim','đồ chơi','hãng xe','kính thiên văn','tàu vũ trụ','vệ tinh','nốt','khủng long','đuôi','file','tệp','định dạng','đại học','trường đại học','trường','học viện','vận động viên','vđv','tay vợt','kỳ thủ','võ sĩ','giải đấu','giải','thương hiệu','vi khuẩn','nấm','diễn viên hollywood'];
const PRE=PREX.map(norm);
const clean=s=>s.replace(/\?/g,'').trim();
for(const p of BANK){p.map=new Map();p.ex=new Map();p.list=p.t.map(l=>l.split(',').map(clean).filter(Boolean));
 p.list.forEach((arr,ti)=>arr.forEach(a=>{const names=a.split('|');for(const n of names){const v={ti,main:names[0]},k=norm(n),x=base(n);if(k&&!p.map.has(k))p.map.set(k,v);if(x&&!p.ex.has(x))p.ex.set(x,v)}}))}
function find(m,n,pre){if(!n)return null;if(m.has(n))return m.get(n);for(const w of pre){if(n.startsWith(w+' ')){const r=n.slice(w.length+1);if(m.has(r))return m.get(r)}}return null}
// Gõ có dấu thì phải khớp đúng dấu (để "đỏ" không thành "độ"); gõ không dấu thì so kiểu bỏ dấu
function look(p,raw){return plain(raw)?find(p.map,norm(raw),PRE):find(p.ex,base(raw),PREX)}

// ---------- Gợi ý khi gõ ----------
// Mỗi câu hỏi dựng chỉ mục một lần, lần đầu được hỏi. Khóa so khớp là chữ đã bỏ dấu,
// kèm bảng vị trí để tô đậm đúng đoạn khớp trên tên gốc có dấu.
const SUG_MAX=6;
const fold=ch=>{if(/['’`]/.test(ch))return'';const c=ch.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');return/^[a-z0-9]$/.test(c)?c:' '};
function keyOf(s){let k='';const map=[];for(let i=0;i<s.length;i++){const f=fold(s[i]);if(!f||(f===' '&&(!k||k.endsWith(' '))))continue;k+=f;map.push(i)}
 while(k.endsWith(' ')){k=k.slice(0,-1);map.pop()}return{k,map}}
function sIndex(p){if(p.sx)return p.sx;
 return p.sx=p.list.flatMap((arr,ti)=>arr.map(a=>{const names=a.split('|').map(s=>s.trim()).filter(Boolean);
  return{ti,main:names[0],al:names.map(n=>{const o=keyOf(n);o.n=n;o.w=[0];for(let i=0;i<o.k.length;i++)if(o.k[i]===' ')o.w.push(i+1);return o})}}))}
// Khoảng cách sửa chữ (có tính đảo 2 chữ cạnh nhau) giữa q và một đoạn đầu của s, tính từ vị trí st. Vượt ngưỡng max thì dừng sớm.
function pdist(q,s,st,max){const n=q.length,m=Math.min(s.length-st,n+max);if(m<n-max)return 99;
 let p2=null,p1=[],cur;for(let j=0;j<=m;j++)p1[j]=j;
 for(let i=1;i<=n;i++){cur=[i];let lo=i;for(let j=1;j<=m;j++){let v=Math.min(p1[j]+1,cur[j-1]+1,p1[j-1]+(q[i-1]===s[st+j-1]?0:1));
   if(p2&&i>1&&j>1&&q[i-1]===s[st+j-2]&&q[i-2]===s[st+j-1])v=Math.min(v,p2[j-2]+1);cur[j]=v;if(v<lo)lo=v}
  if(lo>max)return 99;p2=p1;p1=cur}
 let b=99;for(let j=Math.max(1,n-max);j<=m;j++)if(p1[j]<b)b=p1[j];return b}
// Điểm khớp (nhỏ là tốt): 0 trùng hẳn, 1 khớp đầu tên, 2 khớp đầu một chữ, 3 nằm giữa chữ, 4+ gõ sai vài chữ.
function suggest(p,raw){
 const q0=keyOf(raw).k;if(q0.length<2&&!/^\d/.test(q0))return[];
 const qs=[q0];for(const w of PRE)if(q0.startsWith(w+' ')&&q0.length>w.length+1)qs.push(q0.slice(w.length+1));
 const accent=!plain(raw)?base(raw):'';const best=new Map();
 // Người chơi gõ có dấu: tên khớp đúng dấu được đẩy lên, tên chỉ giống khi bỏ dấu ("hai" khi gõ "hà") bị đẩy xuống.
 const put=(e,a,sc,pos,len)=>{if(accent){const bn=a.b||(a.b=base(a.n));if(bn.startsWith(accent)||bn.includes(' '+accent)||(accent.length>2&&bn.includes(accent)))sc-=.5;else sc+=2}const o=best.get(e);
  if(!o||sc<o.sc||(sc===o.sc&&a.k.length<o.a.k.length))best.set(e,{e,a,sc,pos,len})};
 const sx=sIndex(p);
 for(const q of qs)for(const e of sx)for(const a of e.al){const k=a.k;
  if(k.startsWith(q)){put(e,a,k.length===q.length?0:1,0,q.length);continue}
  let hit=false;for(let x=1;x<a.w.length;x++)if(k.startsWith(q,a.w[x])){put(e,a,2,a.w[x],q.length);hit=true;break}
  if(hit||q.length<3)continue;const i=k.indexOf(q);if(i>0)put(e,a,3,i,q.length)}
 // Gõ sai chính tả: chỉ dò khi có ít hơn 3 gợi ý khớp thẳng và đã gõ từ 4 ký tự, chữ cái đầu phải đúng để bớt nhiễu.
 let strong=0;for(const o of best.values())if(o.sc<4)strong++;
 if(strong<3)for(const q of qs){if(q.length<4)continue;const max=strong||q.length<6?1:2;
  for(const e of sx){const o=best.get(e);if(o&&o.sc<4)continue;
   for(const a of e.al)for(const st of a.w){if(a.k[st]!==q[0])continue;const d=pdist(q,a.k,st,max);if(d<=max)put(e,a,4+d,-1,0)}}}
 return[...best.values()].sort((x,y)=>x.sc-y.sc||x.e.ti-y.e.ti||x.a.k.length-y.a.k.length).slice(0,SUG_MAX)}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function sugHTML(r,i){const n=cap(r.a.n);let t=esc(n);
 if(r.pos>=0&&r.len){const s=r.a.map[r.pos],e=r.a.map[r.pos+r.len-1]+1;t=esc(n.slice(0,s))+'<mark>'+esc(n.slice(s,e))+'</mark>'+esc(n.slice(e))}
 const alt=r.a.n!==r.e.main?`<small>${esc(cap(r.e.main))}</small>`:'';
 return`<li role="option" id="sg${i}" data-i="${i}" aria-selected="false"><span>${t}</span>${alt}</li>`}

// ---------- Tiện ích ----------
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Chọn tối đa 7 câu. Không chọn chủ đề: ưu tiên mỗi câu một chủ đề khác nhau cho đa dạng.
const CATS=[...new Set(BANK.map(p=>p.c))];
const pick=(r,cat)=>{const a=BANK.map((_,i)=>i).filter(i=>!cat||BANK[i].c===cat);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(cat)return a.slice(0,7);const out=[],used=new Set();for(const i of a)if(out.length<7&&!used.has(BANK[i].c)){out.push(i);used.add(BANK[i].c)}
 for(const i of a)if(out.length<7&&!out.includes(i))out.push(i);return out};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayNo=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,1))/864e5)+1};
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vn=n=>Math.round(n).toLocaleString('vi-VN');
const $=id=>document.getElementById(id);
const au=(fn,...a)=>{try{window.SFX&&SFX[fn](...a)}catch(e){}};

const HINT={on:store.get('daosau:hint')!==false};
const stage=$('stage'),shaftEl=$('shaft');
let G=null,timerId=null;

// ---------- Emoji động (Noto Animated Emoji, ảnh WebP động) ----------
// Mỗi emoji là file assets/emoji/<tên>.webp, chỉ tải khi cần. Trước khi ảnh tải xong (hoặc nếu lỗi), ký tự emoji thường vẫn hiện.
// Nếu người dùng bật "giảm chuyển động" thì giữ emoji tĩnh.
function emo(el){const n=el&&el.dataset.e;if(!n||REDUCED)return;const img=new Image();img.alt='';img.decoding='async';
 img.onload=()=>{if(el.isConnected){el.textContent='';el.appendChild(img)}};img.src='assets/emoji/'+n+'.webp'}
const preload=names=>names.forEach(n=>{const i=new Image();i.src='assets/emoji/'+n+'.webp'});
const E=(name,char,cls='')=>`<span class="emo ${cls}" data-e="${name}" aria-hidden="true">${char}</span>`;
function show(html){if(stage.getBoundingClientRect().top<0)window.scrollTo(0,0);stage.innerHTML=html;stage.querySelectorAll('.emo[data-e]').forEach(emo)}

// ---------- Pháo giấy ----------
function boom(ti){if(!window.confetti||REDUCED)return;const c=[TIERS[ti].c,'#f2b632','#ffffff'];
 if(ti>=5){const o={colors:['#6fe3e1','#bff7f6','#ffffff','#f2b632'],disableForReducedMotion:true};confetti({...o,particleCount:140,spread:100,startVelocity:45,origin:{y:.6}});
  setTimeout(()=>{confetti({...o,particleCount:60,angle:60,spread:60,origin:{x:0,y:.7},shapes:['star']});confetti({...o,particleCount:60,angle:120,spread:60,origin:{x:1,y:.7},shapes:['star']})},250);
  const f=document.createElement('div');f.className='flash';document.body.appendChild(f);setTimeout(()=>f.remove(),1000)}
 else confetti({particleCount:40+ti*15,spread:60+ti*8,origin:{y:.65},colors:c,disableForReducedMotion:true})}

// ---------- Giếng mỏ: vẽ, chuột chũi khoan xuống, bụi đất ----------
const LAYERS=['#6e4a2e','#565049','#3b3a40','#2a2a33','#3a2f3f','#4a3416','#12303a'];
const SV='http://www.w3.org/2000/svg';
let S={depth:0,W:0,H:0,top:56,lh:0},parts=[],raf=0,mole=null;
const mainEl=document.querySelector('main');
function drawShaft(){
 const W=Math.max(96,shaftEl.clientWidth||120),H=Math.max(420,shaftEl.clientHeight||600),px=W<150?3:4;
 const mw=(window.Mole?Mole.W:20)*px,mh=(window.Mole?Mole.H:21)*px,top=Math.max(56,mh+14),lh=(H-top)/7,sc=Math.min(1.25,W/150);
 Object.assign(S,{W,H,top,lh,sc,px,mw,mh});
 let s=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><radialGradient id="lg"><stop offset="0" stop-color="#fff3b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>
 <rect width="${W}" height="${top}" fill="#7cc4e8"/><g class="cloud" opacity=".9"><ellipse cx="30" cy="18" rx="16" ry="6" fill="#fff"/><ellipse cx="42" cy="14" rx="10" ry="6" fill="#fff"/></g>
 <rect y="${top-10}" width="${W}" height="10" fill="#4f8a3a"/>`;
 for(let i=0;i<7;i++){const ly=top+i*lh;s+=`<rect y="${ly}" width="${W}" height="${lh+1}" fill="${LAYERS[i]}"/>`;
  for(let k=0;k<7;k++){const qx=((i*37+k*53)%97)/97*W,qy=ly+((i*29+k*41)%89)/89*lh,ore=i>=4,col=i==6?'#6fe3e1':i==5?'#f2b632':i==4?'#d7dde4':'#00000033';
   s+=ore?`<path d="M${qx} ${qy-4}l3 4-3 4-3-4z" fill="${col}" opacity=".85"><animate attributeName="opacity" values=".35;1;.35" dur="${2+k*.4}s" repeatCount="indefinite"/></path>`:`<rect x="${qx}" y="${qy}" width="${px+(k%3)*px}" height="${px+(k%2)*px}" fill="${col}"/>`}
  s+=`<text x="6" y="${ly+lh-8}" fill="#f6ead8" opacity=".75" font-size="12" font-family="Be Vietnam Pro">${vn((i+1)*1000)} m</text>`}
 s+=`<rect id="tun" x="${W/2-mw*.36}" y="${top}" width="${mw*.72}" height="0" fill="#120b07" opacity=".85"/><g id="fx"></g>
 <circle id="glow" r="${mw*.95}" fill="url(#lg)" class="lamp"/></svg>
 <div id="moleBox" style="width:${mw}px;height:${mh}px"></div><div id="miles"></div>
 <div id="bottomGem">${E('gem','💎')}</div>`;
 const st=mole?mole.state:'idle';shaftEl.innerHTML=s;emo(shaftEl.querySelector('#bottomGem .emo'));
 mole=window.Mole?Mole.create($('moleBox')):null;if(mole)mole.set(st);place(S.depth)}
const yOf=d=>S.top+Math.min(d,7000)/1000*S.lh;     // vị trí chân chuột chũi
function place(d){const b=$('moleBox');if(!b)return;const y=Math.max(S.top,yOf(d));
 b.style.transform=`translate(${S.W/2-S.mw/2}px,${y-S.mh+S.px}px)`;$('glow').setAttribute('transform',`translate(${S.W/2},${y-S.mh*.72})`);$('tun').setAttribute('height',Math.max(0,y-S.top-S.mh*.3))}
function dust(x,y,n,colors){const fx=$('fx');if(!fx||REDUCED)return;for(let i=0;i<n;i++){const c=document.createElementNS(SV,'rect');const r=S.px*(1+Math.floor(Math.random()*2));c.setAttribute('width',r);c.setAttribute('height',r);c.setAttribute('fill',colors[i%colors.length]);fx.appendChild(c);
 parts.push({el:c,x:x+(Math.random()-.5)*S.mw*.8,y,vx:(Math.random()-.5)*3.6,vy:-1.5-Math.random()*3.2,life:1})}if(!raf)raf=requestAnimationFrame(tick)}
function tick(){parts=parts.filter(p=>{p.vy+=.18;p.x+=p.vx;p.y+=p.vy;p.life-=.025;if(p.life<=0){p.el.remove();return false}p.el.setAttribute('x',Math.round(p.x));p.el.setAttribute('y',Math.round(p.y));p.el.setAttribute('opacity',p.life);return true});raf=parts.length?requestAnimationFrame(tick):0}
// Rung màn hình: 'rumble' rung nhẹ liên tục lúc đào, 'bump' khi qua mốc, 'quake' khi tới nơi
function shake(kind){if(REDUCED)return;if(kind==='rumble'){mainEl.classList.add('rumble');return}mainEl.classList.remove('rumble',kind);void mainEl.offsetWidth;mainEl.classList.add(kind);setTimeout(()=>mainEl.classList.remove(kind),500)}
// Biển báo khi chuột chũi đi qua mỗi mốc 1.000 m
function milestone(m){if(m<1||m>7)return;const box=$('miles');if(!box)return;const el=document.createElement('div');el.className='mile';el.textContent=vn(m*1000)+' m';
 el.style.top=(S.top+m*S.lh)+'px';box.appendChild(el);setTimeout(()=>el.remove(),1700);au('play','milestone');shake('bump')}
// Bảng điểm treo thả xuống khi chuột chũi tới nơi
let boardEl=null;
function board(t,pts,total){if(boardEl)boardEl.remove();const el=boardEl=document.createElement('div');el.className='board';el.style.setProperty('--c',t.c);el.setAttribute('role','status');
 el.innerHTML=`<div class="ropes"></div><div class="plank">${E(t.em,t.ic)}<div><b>+${pts} điểm</b><span>${esc(t.n)}</span><small>Độ sâu ${vn(total)} m</small></div></div>`;
 const r=stage.getBoundingClientRect();if(r.width>480)el.style.left=(r.left+r.width/2)+'px';
 document.body.appendChild(el);emo(el.querySelector('.emo'));au('play','board');
 setTimeout(()=>el.classList.add('out'),2100);setTimeout(()=>{el.remove();if(boardEl===el)boardEl=null},2700)}
function digTo(target){return new Promise(res=>{const from=S.depth;S.depth=target;if(target===from){place(target);return res()}
 const dur=Math.min(2200,700+(target-from)*1.5),t0=performance.now();au('drill',REDUCED?.3:dur/1000);
 const arrive=()=>{mainEl.classList.remove('rumble');shake('quake');if(mole){mole.set('cheer');setTimeout(()=>{if(mole&&mole.state==='cheer'&&G)mole.set('idle')},1500)}res()};
 if(REDUCED){place(target);return arrive()}
 if(mole)mole.set('dig');shake('rumble');let last=0,lastM=Math.floor(from/1000);
 const step=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.5?2*k*k:1-((-2*k+2)**2)/2,d=from+(target-from)*e;place(d);
  const m=Math.floor(d/1000);if(m>lastM){lastM=m;milestone(m)}
  if(now-last>70){last=now;const layer=Math.min(6,Math.floor(d/1000));dust(S.W/2,yOf(d),3,[LAYERS[layer],'#c9b49a','#8a5a3b'])}
  if(k<1)requestAnimationFrame(step);else{const layer=Math.min(6,Math.floor(target/1000));dust(S.W/2,yOf(target),18,layer>=4?['#f2b632','#6fe3e1','#ffffff']:[LAYERS[layer],'#c9b49a']);arrive()}};
 requestAnimationFrame(step)})}
// Chỉ vẽ lại khi cột đất đổi kích thước thật (lệch từ 2 px), gộp nhiều lần đổi trong một khung hình.
let shaftRaf=0;const shaftRO=new ResizeObserver(()=>{if(shaftRaf)return;shaftRaf=requestAnimationFrame(()=>{shaftRaf=0;
 if(Math.abs(shaftEl.clientWidth-(S.W||0))>=2||Math.abs(shaftEl.clientHeight-(S.H||0))>=2||!$('moleBox'))drawShaft()})});shaftRO.observe(shaftEl);
function resetShaft(d){S.depth=d;place(d);if(mole)mole.set('idle')}

// Đếm số chạy lên
function countUp(el,to,ms,fmt=vn){if(!el)return;if(REDUCED){el.textContent=fmt(to);return}const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/ms);el.textContent=fmt(to*(1-(1-k)**3));if(k<1&&el.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}

// ---------- Màn hình ----------
function home(){
 stop();au('mode','calm');G=null;resetShaft(0);
 const done=store.get('daosau:'+today());
 show(`<div class="hero">${E('think','🤔')}<h2 class="big">Gõ đáp án mà ít ai nghĩ tới.</h2></div>
 <p class="lead">Mỗi ngày có 7 câu hỏi từ 7 chủ đề khác nhau, mỗi câu 25 giây. Đáp án phải đúng, và càng hiếm thì mũi khoan càng xuống sâu. Đào hết 7 câu toàn kim cương thì chạm đáy 7.000 m.</p>
 <p class="note">Kho hiện có ${BANK.length} câu hỏi thuộc ${CATS.length} chủ đề: ${CATS.join(', ')}.</p>
 <div class="ladder">${TIERS.map((t,i)=>`<div class="rung" style="--c:${t.c};animation-delay:${.15+(5-i)*.07}s">${E(t.em,t.ic)}<span><b>${t.n}</b> <em>· ${t.d}</em></span><strong>${t.p} điểm</strong></div>`).reverse().join('')}</div>
 <div class="btns"><button class="b ${done?'':'glow'}" id="daily" type="button">${done?'Xem kết quả hôm nay':'Đào hôm nay · Ngày #'+dayNo()}</button><button class="b alt" id="free" type="button">Đào tự do (luyện tập)</button></div>
 <p class="note">Kho đáp án và độ hiếm do người soạn ước tính sẵn, không lấy từ dữ liệu người chơi. Đáp án đúng mà chưa có trong kho thì bạn được gõ lại từ khác.</p>`);
 $('daily').onclick=()=>done?results(done):start('daily');
 $('free').onclick=topics}
function topics(){
 stop();au('mode','calm');G=null;resetShaft(0);
 show(`<h2 class="big">Chọn mỏ để đào</h2>
 <p class="lead">Luyện tập theo một chủ đề, hoặc trộn tất cả. Kết quả luyện tập không tính vào kỷ lục hằng ngày.</p>
 <div class="chips"><button class="chip all" type="button" data-c="">Tất cả chủ đề <small>${BANK.length} câu</small></button>${CATS.map(c=>`<button class="chip" type="button" data-c="${esc(c)}">${esc(c)} <small>${BANK.filter(p=>p.c===c).length} câu</small></button>`).join('')}</div>`);
 stage.querySelectorAll('.chip').forEach(b=>b.onclick=()=>start('free',b.dataset.c||''))}
function start(mode,cat=''){
 au('play','start');
 const r=mode==='daily'?rng(+today().replace(/-/g,'')):rng(Date.now());
 G={mode,cat,qs:pick(r,mode==='daily'?'':cat),i:0,ans:[],depth:0,day:dayNo()};G.n=G.qs.length;resetShaft(0);
 preload(['hourglass','grimace','anxious'].concat(TIERS.map(t=>t.em)));
 ask()}
function ask(){
 au('mode','play');
 const p=BANK[G.qs[G.i]];
 show(`<div class="meta"><span>Câu ${G.i+1}/${G.n} · ${esc(p.c)}${G.mode==='daily'?' · Ngày #'+G.day:''}</span><span id="sec">${TIME} giây</span></div>
 <div class="timer" id="tm"><i id="bar"></i></div>
 <div class="qrow"><span id="face">${E('think','🤔')}</span><h2 class="q">${esc(p.q)}</h2></div>
 <form id="f" autocomplete="off"><div class="ac"><input id="inp" aria-label="Đáp án của bạn" placeholder="${HINT.on?'Gõ đáp án…':'Gõ đáp án rồi nhấn Enter'}" maxlength="60" role="combobox" aria-autocomplete="list" aria-controls="sug" aria-expanded="false" autocapitalize="off" autocorrect="off" spellcheck="false"><ul id="sug" class="sug" role="listbox" aria-label="Gợi ý đáp án" hidden></ul></div><button class="b" type="submit">Đào!</button></form>
 <div class="msg" id="msg"></div>
 <div class="btns"><button class="b alt" id="skip" type="button">Bỏ qua câu này</button></div>`);
 const inp=$('inp');inp.focus();
 const submit=()=>{const v=inp.value.trim();if(!v)return;closeSug();const hit=look(p,v);
  if(hit)finish(v,hit);else{$('msg').textContent='“'+v+'” chưa có trong mỏ đáp án. Thử từ khác!';inp.classList.remove('shake');void inp.offsetWidth;au('play','wrong');inp.classList.add('shake','bad');setTimeout(()=>inp.classList.remove('bad'),600);inp.select()}};
 $('f').onsubmit=e=>{e.preventDefault();submit()};
 // Gợi ý: gõ tới đâu lọc tới đó (gộp các lần gõ trong cùng một khung hình), mũi tên để chọn, Enter hoặc bấm để nộp.
 const ul=$('sug');let res=[],act=-1,raf=0,lastQ=null;
 const setAct=i=>{if(act>=0&&ul.children[act])ul.children[act].setAttribute('aria-selected','false');act=i;
  if(i>=0&&ul.children[i]){ul.children[i].setAttribute('aria-selected','true');ul.children[i].scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant','sg'+i)}else inp.removeAttribute('aria-activedescendant')};
 function closeSug(){cancelAnimationFrame(raf);raf=0;res=[];act=-1;lastQ=null;ul.hidden=true;ul.innerHTML='';inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}
 const refresh=()=>{raf=0;if(!inp.isConnected)return;const v=inp.value;if(!HINT.on||!v.trim())return closeSug();if(v===lastQ)return;lastQ=v;
  res=suggest(p,v);act=-1;inp.removeAttribute('aria-activedescendant');
  if(!res.length){ul.hidden=true;ul.innerHTML='';inp.setAttribute('aria-expanded','false');return}
  ul.innerHTML=res.map(sugHTML).join('');ul.hidden=false;inp.setAttribute('aria-expanded','true')};
 const later=()=>{if(!raf)raf=requestAnimationFrame(refresh)};
 const choose=i=>{const r=res[i];if(!r)return;inp.value=r.a.n;au('play','click');submit()};
 inp.addEventListener('input',later);
 inp.addEventListener('focus',()=>{lastQ=null;later()});
 inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp)closeSug()},120));
 inp.addEventListener('keydown',e=>{if(ul.hidden||!res.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=res.length;setAct(e.key==='ArrowDown'?(act+1)%n:(act<=0?n-1:act-1))}
  else if(e.key==='Enter'&&act>=0){e.preventDefault();choose(act)}
  else if(e.key==='Escape'){e.preventDefault();closeSug()}});
 ul.addEventListener('pointerdown',e=>e.preventDefault());
 ul.addEventListener('click',e=>{const li=e.target.closest('li');if(li)choose(+li.dataset.i)});
 ul.addEventListener('pointermove',e=>{const li=e.target.closest('li');if(li&&+li.dataset.i!==act)setAct(+li.dataset.i)});
 $('skip').onclick=()=>finish('',null);
 const t0=Date.now();let scared=false,lastSec=TIME;stop();
 timerId=setInterval(()=>{const left=Math.max(0,TIME-(Date.now()-t0)/1000);const b=$('bar');if(!b)return stop();
  b.style.width=(left/TIME*100)+'%';$('tm').classList.toggle('low',left<6);$('sec').textContent=Math.ceil(left)+' giây';
  if(left<6&&!scared){scared=true;const f=$('face');f.innerHTML=E('anxious','😰');emo(f.firstChild)}
  const sec=Math.ceil(left);if(sec!==lastSec){lastSec=sec;if(sec<=5&&sec>0)au('play',sec<=3?'tickHi':'tick')}
  if(left<=0)finish('',null,true)},100)}
function stop(){clearInterval(timerId);timerId=null}
function finish(raw,hit,timeout){
 stop();au('mode','calm');if(!hit)au('play',timeout?'timeout':'skip');const p=BANK[G.qs[G.i]];const pts=hit?TIERS[hit.ti].p:0;
 G.ans.push({q:p.q,a:raw,main:hit?hit.main:'',ti:hit?hit.ti:-1,pts});const target=G.depth+pts*10;G.depth=target;
 const t=hit?TIERS[hit.ti]:null;
 show(`<div class="meta"><span>Câu ${G.i+1}/${G.n} · ${esc(p.c)}</span><span>Độ sâu: <b id="dep">${vn(S.depth)}</b> m</span></div>
 <h2 class="q">${esc(p.q)}</h2>
 <div class="reveal ${t&&hit.ti>=3?'hot':''}" style="--c:${t?t.c:'var(--red)'}">${t?`<div class="tier">${E(t.em,t.ic)}<span style="color:${hit.ti>=3?t.c:'var(--ink)'}">${t.n}</span></div><div class="pts">“${esc(raw)}” · <strong id="pp">+0</strong> điểm · khoan thêm ${vn(t.p*10)} m</div>`
  :`<div class="tier" style="color:var(--red)">${timeout?E('hourglass','⏳'):E('grimace','😬')}${timeout?'Hết giờ!':'Bỏ qua'}</div><div class="pts">+0 điểm</div>`}</div>
 <div class="btns"><button class="b" id="nx" type="button">${G.i<G.n-1?'Câu tiếp theo':'Xem kết quả'}</button></div>`);
 const nx=$('nx');nx.focus();
 if(t){au('reveal',hit.ti);countUp($('pp'),t.p,700,v=>'+'+Math.round(v));setTimeout(()=>boom(hit.ti),250);
  digTo(target).then(()=>board(t,t.p,target));countUp($('dep'),target,REDUCED?0:Math.min(2200,700+t.p*15))}
 nx.onclick=()=>{G.i++;if(G.i<G.n)ask();else{const res={mode:G.mode,cat:G.cat,day:G.day,ans:G.ans,depth:G.depth};
  if(G.mode==='daily'){store.set('daosau:'+today(),res);const best=store.get('daosau:best')||0;if(res.depth>best)store.set('daosau:best',res.depth)}results(res)}}}
function verdict(d){if(d>=6000)return['partyface','🥳','Bạn chạm tới mỏ kim cương!'];if(d>=4500)return['starstruck','🤩','Mạch vàng lấp lánh dưới chân.'];if(d>=3000)return['cool','😎','Xuyên qua vỉa than, khá lắm!'];if(d>=1500)return['muscle','💪','Mới qua tầng sỏi đá, thử nghĩ khác người hơn nhé.'];return['sweat','😅','Còn ở lớp đất mặt. Ngày mai đào sâu hơn!']}
function shareText(r){return`Đào Sâu ${r.mode==='daily'?'· Ngày #'+r.day:'· Luyện tập'+(r.cat?' · '+r.cat:'')}\n${r.ans.map(a=>a.ti<0?'❌':TIERS[a.ti].ic).join('')}\n⛏️ ${vn(r.depth)} m / ${vn(r.ans.length*1000)} m`}
function results(r){
 stop();G=null;S.depth=r.depth;place(r.depth);const best=store.get('daosau:best');
 // Quy đổi về thang 7 câu để chủ đề ít câu (VD: 3 câu) vẫn được nhận xét công bằng
 const sd=r.depth*7/(r.ans.length||7);const [ve,vc,vt]=verdict(sd);
 show(`<div class="meta"><span>${r.mode==='daily'?'Ngày #'+r.day:'Luyện tập'+(r.cat?' · '+esc(r.cat):'')}</span><span>${best?'Kỷ lục: '+vn(best)+' m':''}</span></div>
 <div class="hero">${E(ve,vc)}<div><div class="depth"><span id="dd">0</span> m</div><h2 style="font-size:clamp(22px,3.2vw,30px);margin-top:6px">${vt}</h2></div></div>
 <div class="rows">${r.ans.map((a,i)=>{const t=a.ti<0?null:TIERS[a.ti];return`<div class="row" style="--c:${t?t.c:'#ff6b4a'};animation-delay:${.25+i*.08}s">${t?E(t.em,t.ic):'<span class="emo">❌</span>'}<span>${esc(a.q)}<small>${a.a?'“'+esc(a.a)+'” · '+t.n:'Không trả lời'}</small></span><strong>+${a.pts}</strong></div>`}).join('')}</div>
 <div class="btns"><button class="b" id="cp" type="button">Sao chép kết quả</button><button class="b alt" id="fr" type="button">Đào tự do</button></div>
 <div class="note" id="cpm">${r.mode==='daily'?'Mỗi ngày một bộ câu hỏi mới, quay lại vào ngày mai nhé.':''}</div>`);
 au('fanfare',sd);if(mole)mole.set(sd>=3000?'cheer':'idle');countUp($('dd'),r.depth,1400);if(sd>=3000)setTimeout(()=>boom(sd>=6000?5:4),500);
 $('cp').onclick=async()=>{const m=$('cpm');try{await navigator.clipboard.writeText(shareText(r));m.innerHTML='<span class="ok">Đã sao chép! Dán vào tin nhắn để khoe bạn bè.</span>'}catch(e){m.textContent=shareText(r)}};
 $('fr').onclick=topics}
$('home').onclick=home;
// ---------- Âm thanh: nút bật/tắt, mở khóa sau lần bấm đầu tiên, tiếng bấm nút ----------
function paintHint(){const b=$('tgHint');b.setAttribute('aria-pressed',HINT.on);b.classList.toggle('off',!HINT.on);b.title=HINT.on?'Đang bật gợi ý khi gõ':'Đang tắt gợi ý khi gõ'}
$('tgHint').onclick=()=>{HINT.on=!HINT.on;store.set('daosau:hint',HINT.on);paintHint();const i=$('inp');if(i){i.placeholder=HINT.on?'Gõ đáp án…':'Gõ đáp án rồi nhấn Enter';i.dispatchEvent(new Event('focus'));i.focus()}};
paintHint();
function paintAudio(){const S2=window.SFX;if(!S2)return;[['tgSfx',S2.sfx],['tgMusic',S2.music]].forEach(([id,on])=>{const b=$(id);b.setAttribute('aria-pressed',on);b.classList.toggle('off',!on)})}
if(window.SFX){$('tgSfx').onclick=()=>{SFX.setSfx(!SFX.sfx);paintAudio()};$('tgMusic').onclick=()=>{SFX.setMusic(!SFX.music);paintAudio()};paintAudio();
 const unlock=()=>{SFX.unlock();removeEventListener('pointerdown',unlock,true);removeEventListener('keydown',unlock,true)};
 addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.id!=='nx'&&!b.closest('form'))au('play','click')})}
else document.querySelectorAll('.tg').forEach(b=>b.hidden=true);
emo(document.querySelector('header .emo'));
home();
}
