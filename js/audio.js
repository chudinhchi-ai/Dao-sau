// Đào Sâu: âm thanh và nhạc nền, tạo hoàn toàn bằng Web Audio API (không cần file âm thanh).
// Dùng: SFX.play('click'|'wrong'|'tick'|'timeout'|'skip'|'start'|'milestone'|'board'), SFX.reveal(tầng 0-5), SFX.drill(giây),
//       SFX.fanfare(độ sâu), SFX.mode('calm'|'play'), SFX.setSfx(true/false), SFX.setMusic(true/false).
// Trình duyệt chỉ cho phát tiếng sau lần bấm/gõ đầu tiên, nên âm thanh bắt đầu từ lúc đó.
(function(){
const pref={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v==='1'}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v?'1':'0')}catch(e){}}};
let ctx=null,master,sfxBus,musicBus,echo,noiseBuf;
let sfxOn=pref.get('daosau:sfx',true),musicOn=pref.get('daosau:music',true),mode='calm';

function init(){
 if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 try{ctx=new AC()}catch(e){return false}
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ctx.destination);
 master=ctx.createGain();master.gain.value=.9;master.connect(comp);
 sfxBus=ctx.createGain();sfxBus.gain.value=sfxOn?.8:0;sfxBus.connect(master);
 musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);
 // tiếng vọng hang động cho giai điệu
 echo=ctx.createDelay(1);echo.delayTime.value=.42;const fb=ctx.createGain();fb.gain.value=.38;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
 echo.connect(lp);lp.connect(fb);fb.connect(echo);lp.connect(musicBus);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
 return true}
const now=()=>ctx.currentTime;
const hz=m=>440*2**((m-69)/12);   // số nốt MIDI -> tần số

// Một nốt: dao động + đường bao âm lượng
function tone(f,t,dur,o={}){const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);
 if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);if(o.detune)osc.detune.value=o.detune;
 const v=o.vol??.3,a=o.a??.005;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 let node=g;if(o.lp){const f2=ctx.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;g.connect(f2);node=f2}
 osc.connect(g);node.connect(o.out||sfxBus);if(o.send)node.connect(o.send);osc.start(t);osc.stop(t+dur+.05)}
// Một tiếng ồn đã lọc (bụi đất, tiếng trống lắc, tiếng gió)
function noise(t,dur,o={}){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;
 f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.fto)f.frequency.exponentialRampToValueAtTime(o.fto,t+dur);f.Q.value=o.q??1;
 const v=o.vol??.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a??.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(f);f.connect(g);g.connect(o.out||sfxBus);s.start(t,Math.random());s.stop(t+dur+.05)}

// ---------- Hiệu ứng ----------
const PENTA=[0,3,5,7,10];           // âm giai ngũ cung thứ
const FX={
 click(t){tone(1400,t,.05,{type:'triangle',vol:.12});tone(700,t,.06,{vol:.08})},
 start(t){noise(t,.6,{f:300,fto:3000,q:.8,vol:.18,a:.2});[57,60,64,69].forEach((m,i)=>tone(hz(m),t+.08*i,.35,{type:'triangle',vol:.16}))},
 wrong(t){tone(220,t,.14,{type:'square',vol:.09,lp:900});tone(165,t+.13,.24,{type:'square',vol:.09,lp:700})},
 tick(t){tone(1050,t,.05,{type:'sine',vol:.16});noise(t,.03,{f:3000,q:4,vol:.06})},
 tickHi(t){tone(1500,t,.06,{type:'sine',vol:.2});noise(t,.03,{f:4000,q:4,vol:.07})},
 timeout(t){tone(620,t,.7,{type:'sawtooth',to:150,vol:.11,lp:1400});tone(310,t+.05,.7,{type:'triangle',to:90,vol:.12})},
 skip(t){tone(330,t,.12,{type:'triangle',vol:.14});tone(247,t+.1,.2,{type:'triangle',vol:.12})},
 milestone(t){tone(hz(81),t,.25,{type:'square',vol:.07,lp:3000});tone(hz(88),t+.09,.4,{type:'square',vol:.07,lp:3000})},
 board(t){noise(t,.08,{ft:'lowpass',f:900,vol:.3});tone(180,t,.12,{type:'square',vol:.1,lp:800});[72,76,79,84].forEach((m,i)=>tone(hz(m),t+.08+i*.06,.18,{type:'square',vol:.06,lp:2600}))},
 thud(t){tone(110,t,.35,{to:38,vol:.5});noise(t,.25,{ft:'lowpass',f:500,vol:.25})}
};
function reveal(ti){if(!ok())return;const t=now()+.02,root=57+ti*2,n=3+ti;
 for(let i=0;i<n;i++){const st=PENTA[i%5]+12*Math.floor(i/5);tone(hz(root+st),t+i*.075,.5,{type:ti>=3?'triangle':'sine',vol:.17})}
 const end=t+n*.075;[0,4,7].forEach(s=>tone(hz(root+12+s),end,1.1+ti*.15,{type:'triangle',vol:.09+ti*.01,a:.02}));
 if(ti>=4)for(let i=0;i<10+ti*4;i++)tone(hz(84+PENTA[i%5]+12*(i%2)),end+.05+i*.045,.5,{vol:.05,detune:(Math.random()-.5)*20});
 if(ti===5){tone(hz(45),end,1.6,{type:'sawtooth',vol:.08,lp:600,a:.05});noise(end,1.4,{f:6000,fto:9000,q:.5,vol:.05,a:.3})}}
function drill(sec){if(!ok())return;const t=now(),d=Math.max(.3,sec);
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
 s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(260,t+d);f.Q.value=1.4;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.12);g.gain.setValueAtTime(.22,t+d-.15);g.gain.linearRampToValueAtTime(0,t+d);
 lfo.frequency.value=28;lg.gain.value=.12;lfo.connect(lg);lg.connect(g.gain);
 s.connect(f);f.connect(g);g.connect(sfxBus);s.start(t);s.stop(t+d+.05);lfo.start(t);lfo.stop(t+d+.05);
 tone(62,t,d,{type:'sawtooth',vol:.06,lp:220,a:.1});FX.thud(t+d)}
function fanfare(depth){if(!ok())return;const t=now()+.05,lvl=Math.min(4,Math.floor(depth/1500));
 const seq=[[57,60,64],[57,60,64,69],[60,64,67,72],[60,64,67,72,76],[57,61,64,69,73,76,81]][lvl];
 seq.forEach((m,i)=>tone(hz(m),t+i*.12,.6,{type:'triangle',vol:.16}));const e=t+seq.length*.12;
 seq.slice(-3).forEach(m=>tone(hz(m),e,1.6,{type:'triangle',vol:.1,a:.03}));if(lvl>=3)noise(e,1,{f:7000,q:.6,vol:.05,a:.2})}
const ok=()=>sfxOn&&init()&&ctx.state!=='closed';

// ---------- Nhạc nền: tự sáng tác theo hợp âm Am – F – C – G, nhịp 84 ----------
const BPM=84,STEP=60/BPM/4,CHORDS=[[45,48,52],[41,45,48],[48,52,55],[43,47,50]];
let timer=null,nextT=0,step=0,mel=69;
function schedule(){while(nextT<now()+.12){playStep(step,nextT);nextT+=STEP;step=(step+1)%64}}
function playStep(s,t){const bar=Math.floor(s/16),b=s%16,ch=CHORDS[bar],out=musicBus;
 if(b===0){ch.forEach((m,i)=>tone(hz(m+12),t,STEP*16*1.05,{type:'sawtooth',vol:.025,lp:700,a:.8,detune:i*6-6,out}))}   // lớp đệm
 if(b===0||b===10)tone(hz(ch[0]-12),t,STEP*5,{type:'triangle',vol:.22,a:.02,out});                                      // âm trầm
 if(b===6)tone(hz(ch[0]-5),t,STEP*3,{type:'triangle',vol:.14,a:.02,out});
 if(b%2===0&&Math.random()<(mode==='play'?.5:.32)){                                                                    // giai điệu ngũ cung
  const sc=[57,60,62,64,67,69,72,74,76,79];let i=sc.indexOf(mel);if(i<0)i=5;i=Math.max(0,Math.min(sc.length-1,i+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));mel=sc[i];
  tone(hz(mel),t,STEP*3.5,{type:'triangle',vol:.09,a:.006,out,send:echo})}
 if(Math.random()<.025)tone(hz(91+PENTA[Math.floor(Math.random()*5)]),t,.18,{vol:.05,to:hz(80),out,send:echo});           // giọt nước
 if(mode==='play'){                                                                                                      // nhịp khi đang trả lời
  if(b===0||b===8)tone(120,t,.22,{to:45,vol:.28,out});
  if(b===4||b===12)noise(t,.12,{f:1800,q:.7,vol:.07,out});
  if(b%2===1)noise(t,.04,{f:8000,q:1,vol:.025,out})}}
function startMusic(){if(!musicOn||!init())return;if(ctx.state==='suspended')ctx.resume();
 musicBus.gain.cancelScheduledValues(now());musicBus.gain.setTargetAtTime(.55,now(),.6);
 if(!timer){nextT=now()+.1;step=0;timer=setInterval(schedule,25)}}
function stopMusic(){if(!ctx)return;musicBus.gain.cancelScheduledValues(now());musicBus.gain.setTargetAtTime(0,now(),.25);
 setTimeout(()=>{if(!musicOn&&timer){clearInterval(timer);timer=null}},900)}

window.SFX={
 unlock(){if(init()){if(ctx.state==='suspended')ctx.resume();if(musicOn)startMusic()}},
 play(n){if(ok()&&FX[n])FX[n](now()+.01)},reveal,drill,fanfare,
 mode(m){mode=m},
 get sfx(){return sfxOn},get music(){return musicOn},
 setSfx(v){sfxOn=v;pref.set('daosau:sfx',v);if(ctx)sfxBus.gain.setTargetAtTime(v?.8:0,now(),.05)},
 setMusic(v){musicOn=v;pref.set('daosau:music',v);v?startMusic():stopMusic()}
};
})();
