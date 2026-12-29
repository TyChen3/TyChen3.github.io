
let group,pos;
function showView(el,index){
group=el;let files=el.dataset.files.split(' ');pos=(index+files.length)%files.length;
let name=files[pos],title=el.querySelector('img').alt;
stage.className='';stage.scrollTop=stage.scrollLeft=0;zoom.textContent='Zoom +';photo.src=name+'.webp';
caption.textContent=photo.alt=title+' / '+(/^s[1-7]$/.test(name)?'Sheet '+name.slice(1):name==='EngineRod'?'Engine rod':name==='BrakeBalance'?'Trunnion':(pos+1)+' of '+files.length);
next.disabled=prev.disabled=files.length===1;if(!viewer.open)viewer.showModal()
}
document.querySelectorAll('.tile').forEach(el=>el.onclick=()=>showView(el,0))
prev.onclick=()=>showView(group,pos-1);next.onclick=()=>showView(group,pos+1)
zoom.onclick=()=>zoom.textContent=stage.classList.toggle('big')?'Zoom −':'Zoom +'
viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window&&!reduced.matches){
const enter=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('reveal');enter.unobserve(item.target)}}));
document.querySelectorAll('article').forEach(el=>enter.observe(el))}
for(const dlg of document.querySelectorAll('dialog'))new MutationObserver(()=>document.body.classList.toggle('lock',!!document.querySelector('dialog[open]'))).observe(dlg,{attributes:true,attributeFilter:['open']});
const models={};function getModel(id){if(models[id])return models[id];return new Promise((resolve,reject)=>{let js=document.createElement('script');js.src='models/'+id+'.js';js.onload=()=>resolve(models[id]);js.onerror=reject;document.head.appendChild(js)})}
const modal=document.getElementById('model'),screen3=document.getElementById('orbit'),pen=screen3.getContext('2d'),status3=document.getElementById('modelLabel');
const angles={Bed:[-.69,.45],Com:[2.48,.4],Lan:[.82,.52],Inv:[-.68,.12]};
let yaw,pitch,initial,mesh,held,frame,job=0;
function paint(){
 frame=0;if(!mesh)return;
 const side=held?420:860;
 screen3.width=side;screen3.height=side;
 const pic=pen.createImageData(side,side),pixels=pic.data,zbuf=new Float32Array(side*side).fill(-2),R=side*.475,C=Math.cos(yaw),S=Math.sin(yaw),P=Math.sin(pitch),Q=Math.cos(pitch),A=new Float32Array(9);
 for(let t=0;t<mesh.byteLength;t+=21){
 for(let k=0;k<9;k+=3){
 let o=t+2*k,x=mesh.getInt16(o,true)/32000,y=mesh.getInt16(o+2,true)/32000,z=mesh.getInt16(o+4,true)/32000,d=x*S-y*C;
 A[k]=side/2+R*(x*C+y*S);A[k+1]=side/2+R*(P*d-Q*z);A[k+2]=d*Q+P*z
 }
 let x=A[0],y=A[1],z=A[2],a=A[3],b=A[4],h=A[5],e=A[6],f=A[7],g=A[8],u=a-x,v=b-y,l=e-x,n=f-y,D=u*n-v*l;
 if(Math.abs(D)<.02)continue;
 let X=(v*(g-z)-n*(h-z))*R,Y=(l*(h-z)-u*(g-z))*R,L=Math.sqrt(X*X+Y*Y+D*D),light=.52+.65*Math.abs((X*.37+Y*.83+D*.41)/L),red=mesh.getUint8(t+18)*light,green=mesh.getUint8(t+19)*light,blue=mesh.getUint8(t+20)*light;
 let left=Math.ceil(Math.min(x,a,e)),right=Math.max(x,a,e),bottom=Math.max(y,b,f);
 for(let B=Math.ceil(Math.min(y,b,f));B<=bottom;B++)for(let H=left;H<=right;H++){
 let s=((H-x)*n-(B-y)*l)/D,q=((B-y)*u-(H-x)*v)/D;if(s<0||q<0||s+q>1)continue;
 let idx=B*side+H,d=z+s*(h-z)+q*(g-z);if(zbuf[idx]>=d)continue;
 zbuf[idx]=d;idx*=4;pixels[idx]=red;pixels[idx+1]=green;pixels[idx+2]=blue;pixels[idx+3]=255
 }}
 pen.putImageData(pic,0,0)
}
function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
function home3(){[yaw,pitch]=initial;redraw()}
screen3.onpointerdown=e=>{if(!mesh)return;held=[e.clientX,e.clientY,yaw,pitch];screen3.setPointerCapture(e.pointerId)}
screen3.onpointermove=e=>{if(held){yaw=held[2]+(e.clientX-held[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,held[3]+(e.clientY-held[1])*.01));redraw()}}
screen3.onlostpointercapture=()=>{held=null;redraw()}
modal.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;pitch+=e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0;redraw()}}
modal.onclose=()=>{job++;mesh=null;held=null;pen.clearRect(0,0,860,860)}
for(let [file,id] of Object.entries({BedRoom4:'Bed',Classroom:'Com',LandScape1:'Lan',Spear:'Inv'})){
 const tile=document.querySelector('[data-files^="'+file+'"]'),button=document.createElement('button');
 button.textContent='View in 3D';button.className='open3';tile.after(button);
 button.onclick=async()=>{
 let token=++job;initial=angles[id];status3.textContent='Loading model…';modal.showModal();
 try{let encoded=await getModel(id);if(token!==job)return;
 mesh=new DataView(Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0)).buffer);
 status3.textContent=tile.querySelector('img').alt+' / 3D';home3()
 }catch(err){status3.textContent='Model unavailable. Close to see the render.'}
 }
}
