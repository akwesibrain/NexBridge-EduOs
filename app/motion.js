import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
export function boot(){
const cleanup = new AbortController();
const opts = {signal: cleanup.signal};
const $ = selector => document.querySelector(selector);
const toggle = $('.toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  $('#menu').classList.toggle('open',open);
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
},opts);
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && $('#menu').classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
},opts);
const learners = ['Ama Osei','Kofi Mensah','Esi Arthur','Kwame Adu'];
const states = ['Present','Late','Absent'];
$('#roster').replaceChildren();
learners.forEach((name,i) => {
  const label = document.createElement('label');
  label.textContent = name;
  const select = document.createElement('select');
  select.name = 'learner' + i;
  states.forEach(status => select.add(new Option(status,status)));
  label.append(select);
  $('#roster').append(label);
});
function view(office) {
  $('#teacher').hidden = office;
  $('#office').hidden = !office;
  $('#heading').textContent = office ? 'School office' : 'Morning register';
  $('#heading').focus();
}
$('#roll').onsubmit = event => {
  event.preventDefault();
  const statuses = Array.from(new FormData(event.target).values());
  $('#summary').textContent = states.map(s => statuses.filter(x=>x===s).length + ' ' + s.toLowerCase()).join(' · ');
  const results = $('#results');
  results.replaceChildren();
  statuses.forEach((status,i) => {
    if(status === 'Present') return;
    const row = document.createElement('div');
    row.textContent = learners[i];
    const badge = document.createElement('strong');
    badge.textContent = status === 'Absent' ? 'Absent · Follow up' : 'Late';
    row.append(badge);
    results.append(row);
  });
  if(!results.children.length) results.textContent = 'Everyone is present. No follow-up needed.';
  view(true);
};
$('#back').onclick = () => view(false);
document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>{
  const target = document.getElementById(button.dataset.open);
  button.closest('dialog')?.close();
  target.showModal();
  if(target.id==='demo') {
    $('#roll').reset();
    view(false);
  }
});
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('.close').onclick = () => dialog.close();
});
const handoff=$('#handoff'), clip=$('.handoff-visual'), entry=$('.record');
const runway=$('.runway'), panel=$('.handoff-layout');
const chapters=[...document.querySelectorAll('button[data-scene]')];
const stageData=[['Class register','Absent','Awaiting register'],['School office','Absent','Needs follow-up'],['Updated register','Late','Arrival recorded']];
let current=-1, playback, seek, signal, closed=false;
function writeState(i){
 if(i===current) return;
 current=i;
 chapters.forEach((button,j)=>{
  if(i===j) button.setAttribute('aria-current','step');
  else button.removeAttribute('aria-current');
  button.closest('li').classList.toggle('current',i===j);
 });
 const [context,status,queue]=stageData[i];
 $('#record-context').textContent=context;
 $('#record-state').textContent=status;
 $('#office-state').textContent=queue;
 entry.dataset.scene=i;
 clip.dataset.stage=i;
}
function paint(p){
 const eased=Math.max(0,Math.min(1,(p-.12)/.34));
 const travel=eased*eased*(3-2*eased);
 const distance=entry.parentElement.clientWidth-entry.offsetWidth;
 entry.style.transform='translateX('+Math.round(travel*distance)+'px)';
 writeState(p>=.80?2:p>=.46?1:0); signal?.draw(travel,p);
}
paint(0);
chapters.forEach((button,i)=>button.onclick=()=>{
 const p=[.04,.56,.94][i];
 if(playback && seek) seek(p);
 else paint(p);
});
let mm; if(gsap && ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 mm=gsap.matchMedia(); mm.add('(prefers-reduced-motion: no-preference)',()=>{
  handoff.classList.add('motion-ready');
  let live=true; import('./signal').then(m=>{if(live&&!closed)signal=m.createSignal(clip);}).catch(()=>{});
  const size=new ResizeObserver(()=>panel.style.setProperty('--panel-height',panel.offsetHeight+'px'));
  size.observe(panel);
  const model={p:0};
  playback=gsap.to(model,{p:1,ease:'none',scrollTrigger:{
   trigger:runway,start:'top center',end:()=>window.innerHeight>=760?'bottom 70%':'bottom 55%',
   scrub:.28,invalidateOnRefresh:true
  },onUpdate:()=>paint(model.p)});
  seek=p=>{
   const t=playback.scrollTrigger;
   window.scrollTo({top:t.start+(t.end-t.start)*p,behavior:'instant'});
   t.update();
   if(t.getTween()) t.getTween().progress(1);
  };
  gsap.timeline({defaults:{ease:'power3.out'}})
   .from('.hero-label',{y:8,opacity:.54,duration:.38},0)
   .from('.intro h1',{y:21,opacity:.58,duration:.71},.06)
   .from('.intro p:not(.hero-label)',{y:13,opacity:.64,duration:.55},.18)
   .from('.intro .btn, .hero-link',{y:8,opacity:.74,duration:.45,stagger:.08},.27)
   .fromTo('.hero',{'--hero-lens':1.065},{'--hero-lens':1,duration:1.1,clearProps:'--hero-lens'},0);
  gsap.utils.toArray('.stories article img, .portrait').forEach(image=>{
   gsap.fromTo(image,{clipPath:'inset(0 0 10% 0 round 10px)',y:11,opacity:.78},
    {clipPath:'inset(0 0 0% 0 round 10px)',y:0,opacity:1,duration:.76,ease:'power3.out',
     clearProps:'clipPath,transform,opacity',scrollTrigger:{trigger:image,start:'top 90%',once:true}});
  });
  return ()=>{live=false;signal?.dispose();signal=null;size.disconnect();handoff.classList.remove('motion-ready');playback=null;seek=null;paint(0);};
 });
}

return ()=>{closed=true;cleanup.abort();mm?.revert();}; }
