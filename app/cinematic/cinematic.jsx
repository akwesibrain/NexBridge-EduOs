"use client";

import {useEffect,useRef,useState} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowDown,ArrowRight,ArrowUpRight,BookOpen,Bus,ClipboardList,CreditCard,GraduationCap,ShieldCheck,Users,Wallet} from "lucide-react";
import S from "./cinematic.module.css";
import PhotoSequence from "./photo-sequence";
import {createPortalProjection} from "./portal-projection";

const dashboard="/assets/eduos-cinematic-dashboard.webp";
const chapters=[
  ["01","Arrival",0],["02","Approach",.22],["03","Reception",.43],
  ["04","Staircase",.65],["05","Operations",.921],["06","Explore",1]
];
const modules=[
  ["Student Management",Users,"Student records, class groups and attendance."],
  ["Admissions and Enrolment",ClipboardList,"Follow applications through to enrolment."],
  ["Academic Management",BookOpen,"Organise timetables, classes and results."],
  ["Fees and Finance",CreditCard,"Find balances, invoices and receipts."],
  ["Staff and Payroll",Wallet,"Bring staff records and payroll together."],
  ["Parent Portal",GraduationCap,"Give families one place to check school updates."],
  ["Transport Management",Bus,"See routes, runs and learner manifests."],
  ["Security and Student Pickup",ShieldCheck,"Check a pickup authorisation before handover."]
];
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t);};
const bands=[[0,.15],[.15,.35],[.35,.50],[.50,.875],[.875,.954],[.954,1.01]];
const artworkLabel=["Morning outside the school","The approach to the school","School reception","Up the school staircase","School Admin dashboard","Explore EduOS"];

function Mark(){return <svg viewBox="0 0 28 28" width="25" height="25" fill="none" aria-hidden="true"><path d="M3 7.5 13.5 3l11.5 4.5v13L14 26l-11-5.5zM3.2 7.7 14 13l10.7-5.3M14 13v13" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>}
function ModuleTag({item}){const [name,Icon]=item;return <span><Icon size={15} aria-hidden="true"/>{name}</span>;}

export default function Cinematic(){
  const run=useRef(null),stage=useRef(null),finale=useRef(null),dialog=useRef(null);
  const scroll=useRef(null),lenis=useRef(null),opener=useRef(null);
  const previous=useRef(-1),lastModules=useRef(-1);
  const [phase,setPhase]=useState(0),[modulePair,setModulePair]=useState(0);
  const [quiet,setQuiet]=useState(false);
  useEffect(()=>{
    let ended=false,seq=0,active=false,endAnimation=null,stairProjection=null;
    gsap.registerPlugin(ScrollTrigger);
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const poor=()=>Boolean(navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2));
    let p=0;
    const renderPortal=createPortalProjection(stage.current);
    const paint=value=>{
      p=document.documentElement.hasAttribute("data-eduos-reload")?0:clamp(value);
      let next=bands.findIndex(([a,b])=>p>=a&&p<b);if(next<0)next=5;
      if(next!==previous.current){previous.current=next;setPhase(next);}
      const pair=Math.min(3,Math.floor(clamp((p-.55)/.27)*4));
      if(pair!==lastModules.current){lastModules.current=pair;setModulePair(pair);}
      const element=stage.current;if(!element)return;
      const vars={
        progress:p,
        title:1-smooth(p,.145,.25),
        approach:smooth(p,.22,.275)*(1-smooth(p,.31,.355)),
        reception:smooth(p,.443,.477)*(1-smooth(p,.525,.568)),
        reveal:smooth(p,.555,.600)*(1-smooth(p,.788,.830)),
        landing:smooth(p,.816,.860)*(1-smooth(p,.875,.908)),
        dashboard:smooth(p,.880,.919)*(1-smooth(p,.954,.992)),
        final:smooth(p,.954,.998),
        'photo-grade':.91-.20*smooth(p,.52,.60)+.20*smooth(p,.851,.906),
        'upper-fallback':1-smooth(p,.712,.747),

      };
      Object.entries(vars).forEach(([key,val])=>element.style.setProperty("--"+key,val.toFixed(4)));
      element.dataset.progress=p.toFixed(4);
      renderPortal(p);
      stairProjection?.render(p);
    };
    function teardown(){
      scroll.current?.kill();scroll.current=null;
      endAnimation?.revert();endAnimation=null;
      lenis.current?.destroy();lenis.current=null;
      stairProjection?.dispose();stairProjection=null;
      active=false;
    }
    function setup(){
      const ticket=++seq;
      teardown();
      const reduced=media.matches;setQuiet(reduced);
      if(reduced){paint(0);return;}
      active=true;
      import("./stair-projection").then(({mountStairProjection})=>{
        if(ended||seq!==ticket||!active)return;
        stairProjection=mountStairProjection(stage.current);
        stairProjection?.render(p);
      }).catch(()=>{});
      scroll.current=ScrollTrigger.create({
        trigger:run.current,start:"top top",end:"bottom bottom",onUpdate:self=>paint(self.progress),onRefresh:self=>paint(self.progress),
      });
      paint(scroll.current.progress);
      endAnimation=gsap.fromTo(finale.current.querySelectorAll("article"),{opacity:.23,y:18},{opacity:1,y:0,stagger:.06,duration:.35,ease:"power2.out",scrollTrigger:{trigger:finale.current,start:"top 93%",end:"top 23%",scrub:true}});
      if(!poor()&&matchMedia("(pointer: fine)").matches){
        import("lenis").then(({default:Lenis})=>{
          if(ended||seq!==ticket||!active)return;
          lenis.current=new Lenis({autoRaf:true,smoothWheel:true,syncTouch:false,duration:.78,allowNestedScroll:true,anchors:false});
          lenis.current.on("scroll",ScrollTrigger.update);
        }).catch(()=>{});
      }
    }
    const entrance=stage.current?.querySelector("[data-entry-photo]");
    const onEntranceLoad=()=>paint(p);
    entrance?.addEventListener("load",onEntranceLoad);
    setup();media.addEventListener("change",setup);
    return ()=>{ended=true;entrance?.removeEventListener("load",onEntranceLoad);media.removeEventListener("change",setup);teardown();};
  },[]);
  function jump(index){
    if(index===5){const target=finale.current;if(!target)return;if(lenis.current&&!quiet)lenis.current.scrollTo(target,{duration:.85,force:true});else target.scrollIntoView({behavior:quiet?"instant":"smooth"});return;}
    const t=scroll.current;if(!t){document.querySelector("#scene-guide")?.scrollIntoView();return;}
    const top=t.start+(t.end-t.start)*chapters[index][2];
    if(lenis.current)lenis.current.scrollTo(top,{duration:.85});else window.scrollTo({top,behavior:"smooth"});
  }
  function demo(event){
    opener.current=event.currentTarget;dialog.current.showModal();lenis.current?.stop();
  }
  function onDialogClose(){lenis.current?.start();opener.current?.focus();}
  const sceneVisible=(index)=>phase===index;
  return <main className={S.page} data-cinematic="" data-motion={quiet?"reduced":"scroll"} data-render="photo">
    <a className={S.skip} href="#experience">Skip to EduOS modules</a>
    <section className={S.run} ref={run} aria-label="Cinematic campus walkthrough">
      <div ref={stage} className={S.pin} data-cinematic-stage="" data-phase={phase}>
        <div className={S.screen}>
          <PhotoSequence/>
          <div className={S.grade} aria-hidden="true"/>
          <div className={S.curtain} aria-hidden="true"/>
        </div>
        <header className={S.nav}>
          <a href="/" className={S.brand} aria-label="NexBridge EduOS home"><Mark/><span>NexBridge <b>EduOS</b></span></a>
          <span className={S.navNote}>THE CAMPUS WALKTHROUGH</span>
          <div><a href="/sign-in/" className={S.sign}>Sign In</a><button type="button" className={S.navDemo} onClick={demo}>Request Demo <ArrowUpRight size={15} aria-hidden="true"/></button></div>
        </header>
        <div className={S.overlay}>
          <div className={S.intro}>
            <p className={S.kicker}><i/> NEXBRIDGE EDUOS</p>
            <h1>The future of<br/> education <em>starts here.</em></h1>
            <p className={S.lead}>The school day, from the entrance to the office, on one system.</p>
            <button type="button" className={S.scroll} onClick={()=>jump(1)} tabIndex={phase===0?0:-1}><span><ArrowDown size={15} aria-hidden="true"/></span> Scroll to enter</button>
          </div>
          <div className={S.approach} aria-hidden={!sceneVisible(1)}><span>02 / THE APPROACH</span><p>Follow the path inside.</p></div>
          <div className={S.reception} aria-hidden={!sceneVisible(2)}>
            <p className={S.kicker}><i/> 03 / RECEPTION</p><h2>One institution.<br/><em>One connected system.</em></h2>
          </div>
          <div className={S.ascent} aria-hidden={!sceneVisible(3)}>
            <div><p className={S.kicker}><i/> 04 / UPSTAIRS</p><h2>From the front desk <em>to the classroom.</em></h2></div>
            <div className={S.tags} aria-label="Featured modules">{modules.slice(modulePair*2,modulePair*2+2).map(item=><ModuleTag key={item[0]} item={item}/>)}</div>
          </div>
          <div className={S.landing} aria-hidden="true"><p className={S.kicker}><i/> THE UPPER FLOOR</p><h2>Upstairs, where <em>learning happens.</em></h2></div>
          <div className={S.dashboard} aria-hidden={!sceneVisible(4)}>
            <div><p className={S.kicker}><i/> 05 / SCHOOL ADMIN</p><h2>Everything your institution needs. <em>Connected.</em></h2><p className={S.lead}>See registers, follow-ups and daily operations in one dashboard.</p></div>
            <figure><img src={dashboard} alt="EduOS School Admin dashboard with sample attendance, register submissions and school priorities." width="1210" height="800" loading="lazy"/><figcaption>NEXBRIDGE EDUOS / SAMPLE SCHOOL DASHBOARD</figcaption></figure>
          </div>
          <div className={S.outro} aria-hidden={!sceneVisible(5)}><p className={S.kicker}><i/> 06 / EXPLORE EDUOS</p><h2>See how the <em>school day fits together.</em></h2></div>
        </div>
        <div className={S.controls}>
          <nav aria-label="Walkthrough chapters">{chapters.map(([num,label],i)=><button key={num} type="button" aria-label={num+" "+label} aria-current={phase===i?"step":undefined} onClick={()=>jump(i)}><span>{num}</span><b>{label}</b></button>)}</nav>
          <div className={S.caption} aria-hidden="true">{artworkLabel[phase]}</div>
          <span className={S.progress} aria-hidden="true"/>
        </div>
      </div>
    </section>
    <section ref={finale} id="experience" className={S.finale} aria-labelledby="experience-title">
      <div className={S.endIntro}><p className={S.kicker}><i/> THE EDUOS WORKSPACE</p><h2 id="experience-title">From the register<br/> to pickup at the gate.</h2><p>Follow the work that connects teachers, the school office and families.</p></div>
      <div className={S.grid} id="scene-guide">{modules.map(([name,Icon,desc],i)=><article key={name} style={{"--i":i}}><Icon size={22} strokeWidth={1.5} aria-hidden="true"/><h3>{name}</h3><p>{desc}</p></article>)}</div>
      <div className={S.endActions}><button className={S.primary} type="button" onClick={demo}>Request a Demo <ArrowUpRight size={17} aria-hidden="true"/></button><a className={S.secondary} href="/school-admin/">Explore EduOS <ArrowRight size={17} aria-hidden="true"/></a></div>
      <footer><a href="/" className={S.brand}><Mark/><span>NexBridge <b>EduOS</b></span></a><a href="/workspace/">Open demo workspace <ArrowUpRight size={14} aria-hidden="true"/></a></footer>
    </section>
    <dialog className={S.dialog} ref={dialog} aria-labelledby="cin-demo-title" onClose={onDialogClose} onClick={event=>{if(event.target===event.currentTarget)dialog.current.close();}}>
      <div data-lenis-prevent="">
        <form method="dialog"><button type="submit" aria-label="Close demo">×</button></form>
        <p className={S.kicker}><i/> NEXBRIDGE EDUOS</p><h2 id="cin-demo-title">Try a guided demo.</h2>
        <p>See a fictional class register and the school office dashboard. This preview does not send booking requests.</p>
        <a className={S.primary} href="/workspace/">Open sample workspace <ArrowRight size={16} aria-hidden="true"/></a>
      </div>
    </dialog>
  </main>;
}
