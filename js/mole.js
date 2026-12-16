// Đào Sâu: chuột chũi pixel art. Mỗi khung hình là một lưới 20×21 điểm ảnh, vẽ ra canvas rồi phóng to (giữ cạnh vuông).
// Muốn sửa hình: đổi ký tự trong BODY/PAW/FOOT. Bảng màu ở PAL ('.' là trong suốt).
(function(){
const PAL={o:'#2b1a10',h:'#f2b632',H:'#c98b10',l:'#fff7c2',f:'#7a4a2e',F:'#9c6a45',b:'#d7a77a',e:'#120b07',w:'#ffffff',n:'#ff7f9a',p:'#ffb3c1',c:'#f6ead8',k:'#e9967a'};
const W=20,H=21;
// Thân (mũ bảo hộ có đèn, mắt, mũi hồng, bụng sáng)
const BODY=[
'......oooooooo......',
'.....ohhhllhhho.....',
'....ohhhhllhhhho....',
'...ohhhhhhhhhhhho...',
'..oHHHHHHHHHHHHHHo..',
'..offffffffffffffo..',
'.offffffffffffffffo.',
'.offfweffffffwefffo.',
'.offfeeffffffeefffo.',
'.offkkfffnnfffkkffo.',
'.offffbbbnnbbbffffo.',
'.offfbbbbbbbbbbfffo.',
'.offbbbbbbbbbbbbffo.',
'.offbbbbbbbbbbbbffo.',
'.offfbbbbbbbbbbfffo.',
'..offffffffffffffo..',
'...ooffffffffffoo...',
'.....oooooooooo.....'];
const BLINK={7:'.offfooffffffoofffo.',8:'.offffffffffffffffo.'};
// Tay (móng vuốt hướng xuống) và bàn chân
const PAW=['.ooo.','opppo','opppo','cpcpc'];
const PAWUP=[...PAW].reverse();
const FOOT=['opo','ooo'];
function grid(){const g=[];for(let y=0;y<H;y++)g.push(Array(W).fill('.'));return g}
function stamp(g,spr,x,y,flip){spr.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='.')return;const xx=flip?x+row.length-1-c:x+c,yy=y+r;if(yy>=0&&yy<H&&xx>=0&&xx<W)g[yy][xx]=ch}))}
function body(g,blink,dy=0){BODY.forEach((row,r)=>{const src=blink&&BLINK[r]?BLINK[r]:row;[...src].forEach((ch,c)=>{if(ch!=='.'&&r+dy>=0)g[r+dy][c]=ch})})}
// Mô tả từng khung: vị trí tay trái/phải (x,y,giơ lên?) và chân
function frame(o){const g=grid();
 stamp(g,FOOT,o.lf[0],o.lf[1]);stamp(g,FOOT,o.rf[0],o.rf[1],true);
 body(g,o.blink,o.dy||0);
 stamp(g,o.lp[2]?PAWUP:PAW,o.lp[0],o.lp[1]);stamp(g,o.rp[2]?PAWUP:PAW,o.rp[0],o.rp[1],true);return g}
const SPEC={
 idle:{lp:[0,11],rp:[15,11],lf:[5,18],rf:[12,18]},
 blink:{lp:[0,11],rp:[15,11],lf:[5,18],rf:[12,18],blink:1},
 dig1:{lp:[1,16],rp:[15,8,1],lf:[5,17],rf:[12,18]},
 dig2:{lp:[0,8,1],rp:[14,16],lf:[5,18],rf:[12,17]},
 cheer:{lp:[0,4,1],rp:[15,4,1],lf:[5,18],rf:[12,18],dy:1}
};
const cache={};
function canvasOf(name){if(cache[name])return cache[name];const g=frame(SPEC[name]);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 g.forEach((row,y)=>row.forEach((ch,c)=>{if(ch!=='.'){x.fillStyle=PAL[ch];x.fillRect(c,y,1,1)}}));return cache[name]=cv}
// Chuột chũi động: tạo canvas hiển thị, đổi trạng thái 'idle' | 'dig' | 'cheer'
function create(el){const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.className='pix';el.appendChild(cv);const x=cv.getContext('2d');
 let state='idle',i=0,last=0,raf=0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const draw=n=>{x.clearRect(0,0,W,H);x.drawImage(canvasOf(n),0,0)};
 const seq={idle:['idle','idle','idle','idle','idle','blink'],dig:['dig1','dig2'],cheer:['cheer','idle']};
 const speed={idle:420,dig:110,cheer:260};
 const loop=t=>{if(!cv.isConnected){cancelAnimationFrame(raf);return}if(t-last>speed[state]){last=t;const s=seq[state];draw(s[i++%s.length])}raf=requestAnimationFrame(loop)};
 draw('idle');if(!reduced)raf=requestAnimationFrame(loop);
 return{set(s){if(s!==state){state=s;i=0;last=0;if(reduced)draw(s==='cheer'?'cheer':'idle')}},get state(){return state},canvas:cv}}
window.Mole={create,canvasOf,W,H,SPEC};
})();
