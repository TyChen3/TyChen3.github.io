const $=id=>document.getElementById(id);
const nav=$('navlinks'),toggle=$('menu');
function menuState(open){
 nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',open);toggle.textContent=open?'Close ×':'Menu +'
}
toggle.onclick=()=>menuState(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuState(false);toggle.focus()}});
const assembly=document.querySelector('.assembly .tile');
document.querySelectorAll('.thumbs button').forEach((el,i)=>el.onclick=()=>showView(assembly,i));
$('sheets').onclick=()=>showView(assembly,2);
$('inspect').onclick=()=>{wire=true;draw();c.focus({preventScroll:true});c.scrollIntoView({block:'center'})}
document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText('t384chen@uwaterloo.ca');$('copy').textContent='Copied'}
 catch(e){const range=document.createRange();range.selectNodeContents(document.querySelector('.email').firstChild);let sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('copy').textContent='Email selected'}
 setTimeout(()=>$('copy').textContent='Copy email',2100)
}
if('IntersectionObserver' in window){
 const spy=new IntersectionObserver(changes=>changes.forEach(change=>{
 const a=nav.querySelector('a[href="#'+change.target.id+'"]');if(a)a.classList.toggle('current',change.isIntersecting)
 }),{rootMargin:'-20% 0px -65% 0px'});
 document.querySelectorAll('section,footer').forEach(s=>spy.observe(s))
}
