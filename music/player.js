'use strict';
const el=id=>document.getElementById(id);
const audio=el('sound'), dock=el('loaded'), record=el('record'), seek=el('seek');
const bars=[...document.querySelectorAll('.waveform i')];
let loaded=false,flight=null,seeking=false,request=0;

// Read the current pose so a tap during the entrance continues the same spin.
function pose(node){
 const matrix=getComputedStyle(node).transform;
 if(matrix==='none'||!window.DOMMatrixReadOnly)return {angle:0,y:0};
 const mat=new DOMMatrixReadOnly(matrix);
 return {angle:Math.atan2(mat.b,mat.a)*180/Math.PI,y:mat.m42}
}
function move(back=false){
 if(flight){flight.cancel();flight=null}
 const origin=record.querySelector('.disc'), art=record.querySelector('.art');
 const source=back?dock.querySelector('.disc'):origin;
 const start=source?pose(source).angle:0;
 const rotation=back?start:start+pose(art).angle;
 const disk=origin.cloneNode(true);
 const a=art.getBoundingClientRect(), b=dock.getBoundingClientRect();
 dock.textContent='';
 record.classList.add('active');
 const land=()=>{if(loaded)dock.appendChild(disk);else record.classList.remove('active')};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!disk.animate||!b.width){land();return}
 const ghost=disk.cloneNode(true);ghost.classList.add('fly');
 const top=b.top-pose(document.querySelector('.machine')).y;
 const dx=a.left+(a.width-b.width)/2-b.left,dy=a.top+(a.height-b.height)/2-top;
 Object.assign(ghost.style,{width:b.width+'px',height:b.height+'px',top:top+'px',left:b.left+'px'});
 document.body.appendChild(ghost);
 const initial=back?0:(rotation>-28?rotation-360:rotation);
 const end=back?(rotation<0?rotation+360:rotation):0;
 const keys=[
  {transform:'translate('+dx+'px,'+dy+'px) scale('+(record.offsetWidth*.97/b.width)+') rotate('+initial+'deg)'},
  {transform:'translate('+(dx*.45)+'px,'+(dy*.48-34)+'px) scale(1.02) rotate('+((initial+end)*.5)+'deg)'},
  {transform:'translate(0,0) scale(1) rotate('+end+'deg)'}
 ];
 // Use the visible size during the opening scale animation, including hover lift.
 if(!back){
  const rect=record.getBoundingClientRect();
  keys[0].transform='translate('+dx+'px,'+dy+'px) scale('+(rect.width*.97/b.width)+') rotate('+initial+'deg)';
 }
 const anim=ghost.animate(back?keys.reverse():keys,{duration:back?460:640,easing:'cubic-bezier(.32,.03,.18,1)',fill:'both'});
 flight=anim;
 const finish=()=>{ghost.remove();if(flight===anim){flight=null;land()}};
 anim.onfinish=finish;anim.oncancel=finish;
}
function update(){
 const playing=loaded&&!audio.paused&&!audio.ended&&!audio.error;
 const label=playing?'Pause':loaded&&audio.ended?'Replay':loaded&&audio.currentTime>0?'Resume':'Play';
 document.body.classList.toggle('playing',!!playing);
 el('state').textContent=!loaded?'NO DISC':audio.error?'READ ERROR':'01 / '+(audio.ended?'FINISHED':playing?'PLAYING':'PAUSED');
 el('title').textContent=loaded?'6 — Ty Chen':'Tap the disc';
 for(const icon of ['action','listenIcon'])el(icon).setAttribute('href',playing?'#pause':'#play');
 el('label').textContent=label+' track';
 for(const b of [el('toggle'),record])b.setAttribute('aria-label',label+' 6 by Ty Chen');
 el('out').disabled=!loaded;
 for(const id of ['prev','next'])el(id).disabled=!loaded||!Number.isFinite(audio.duration);
 position()
}
function stamp(s){s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function position(){
 const duration=Number.isFinite(audio.duration)?audio.duration:0;
 const now=loaded?(seeking?duration*seek.value/1000:audio.currentTime):0;
 const pct=duration?now/duration:0;
 seek.disabled=!loaded||!duration;el('now').textContent=stamp(now);el('end').textContent=stamp(duration||168.864);
 if(!seeking)seek.value=pct*1000;
 seek.style.setProperty('--pct',pct*100+'%');seek.setAttribute('aria-valuetext',stamp(now)+' of '+el('end').textContent);
 bars.forEach((bar,i)=>bar.classList.toggle('past',i<bars.length*pct))
}
function toggle(){
 if(loaded&&!audio.paused){audio.pause();return}
 if(!loaded){loaded=true;move()}
 const token=++request;
 el('notice').textContent='';
 if(audio.error)audio.load();
 if(audio.ended)audio.currentTime=0;
 audio.play().catch(err=>{
  if(token!==request||err.name==='AbortError')return;
  el('notice').textContent=err.name==='NotAllowedError'?'Tap Play to start the track.':'Playback unavailable in this browser. Open the audio directly below.';
  el('direct').hidden=false;
  update()
 });
 update()
}
record.onclick=el('toggle').onclick=el('listen').onclick=toggle;
el('out').onclick=()=>{
 if(!loaded)return;
 loaded=false;request++;seeking=false;audio.pause();audio.currentTime=0;move(true);update()
};
el('prev').onclick=()=>{audio.currentTime=Math.max(0,audio.currentTime-10)};
el('next').onclick=()=>{audio.currentTime=Math.min(audio.duration,audio.currentTime+10)};
el('loop').onclick=()=>{audio.loop=!audio.loop;el('loop').setAttribute('aria-pressed',String(audio.loop))};
seek.oninput=()=>{seeking=true;position()};
seek.onchange=()=>{seeking=false;if(loaded&&Number.isFinite(audio.duration))audio.currentTime=audio.duration*seek.value/1000;position()};
seek.onpointercancel=()=>{seeking=false;position()};
for(const event of ['loadedmetadata','durationchange','play','pause','playing','error','ended'])audio.addEventListener(event,update);
audio.addEventListener('timeupdate',position);
for(let i=0;i<13;i++){const bar=document.createElement('i');bar.style.animationDelay=(-(i*7%13)*.07)+'s';document.querySelector('.meter').append(bar)}
update()
