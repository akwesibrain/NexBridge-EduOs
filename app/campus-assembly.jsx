"use client";
import {useEffect,useId,useRef,useState} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import S from "./campus-assembly.module.css";

const image="/assets/eduos-campus-cutaway.jpg";
const layers=[
  ["Foundation","M90 1133L167 1053H1081L1165 1130V1179L1114 1186H941L931 1198H322L306 1185H142L90 1181Z",45,-88,0],
  ["Ground floor","M81 880L93 860L129 799L244 795L254 787L496 784L509 772H751L766 783L1007 787L1019 794L1127 802L1155 860L1174 882L1175 1014H797L796 1057H456L454 1014H81Z",28,-51,.02],
  ["Learning floor","M83 707L99 694L161 628L269 623L293 615H950L981 622L1085 625L1151 693L1170 709V740H84Z",10,-16,.12],
  ["Upper walls","M73 478L103 451L169 432L264 433L279 426L438 425L465 423H806L819 427L988 426L1002 432L1084 432L1142 452L1183 478V591H1018L981 573H281L241 594H74Z",-10,9,.25],
  ["Roof","M51 369L185 257L330 250L368 215L430 208L579 208L581 194H674L677 208H825L885 216L925 250L1067 255L1204 370L1196 389H935L914 380H341L318 390H56Z",-22,48,.40],
  ["Cupola","M579 66L587 57L591 36L603 21L619 16L626 10L634 16L650 21L663 37L667 59L674 67V88L669 91V135L676 147V175H572V148L580 136V91L577 87Z",-32,85,.52],
];
const chapters=[
  ["Classroom","Take the morning register","A teacher marks who’s present, late or absent before the first lesson.",.02],
  ["School office","See what needs a follow-up","The office sees which class registers are still due and which entries need a check-in.",.48],
  ["Whole school","Work from the same record","When the teacher updates an entry, the office can see the change without asking for another register.",.96],
];
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);

export default function CampusAssembly(){
  const root=useRef(null),art=useRef(null),segment=useRef(null),last=useRef(-1);
  const prefix=useId(),[current,setCurrent]=useState(0);
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (min-height: 540px)",()=>{
      const groups=[...art.current.querySelectorAll("[data-campus-layer]")];
      const section=root.current;
      function paint(progress){
        const p=clamp(progress);
        for(let i=0;i<groups.length;i++){
          const [, ,from,to,start]=layers[i], n=smooth(clamp((p-start)/(.88-start)));
          groups[i].setAttribute("transform","translate(0 "+(from+(to-from)*n).toFixed(2)+")");
        }
        const step=p<.35?0:p<.75?1:2;
        if(step!==last.current){last.current=step;setCurrent(step);}
        section.style.setProperty("--campus-progress",p.toFixed(4));
        section.dataset.campusProgress=p.toFixed(3);
      }
      segment.current=ScrollTrigger.create({trigger:section,start:()=>"top top+="+stickyTop(section),end:"bottom bottom",invalidateOnRefresh:true,onUpdate:self=>paint(self.progress),onRefresh:self=>paint(self.progress)});
      paint(segment.current.progress);
      return ()=>{segment.current?.kill();segment.current=null;};
    });
    return ()=>mm.revert();
  },[]);
  function jump(position){
    const t=segment.current;
    if(!t)return;
    window.scrollTo({top:t.start+(t.end-t.start)*position,behavior:"smooth"});
  }
  return <section ref={root} id="campus-story" className={S.story} aria-labelledby="campus-story-title">
    <div className={S.sticky} data-campus-sticky="">
      <div className={S.copy}>
        <p className={S.eyebrow}>THE SCHOOL DAY, CONNECTED</p>
        <h2 id="campus-story-title">From classroom<br className={S.desktopBreak}/> to school office.</h2>
        <p className={S.description}>Follow one attendance record through EduOS as the campus comes together.</p>
        <p className={S.scrollNote}>Scroll to assemble the campus <span aria-hidden="true">↓</span></p>
        <ol className={S.chapters}>
          {chapters.map(([label,title,detail,at],i)=><li key={label} data-current={current===i}>
            <button type="button" aria-current={current===i?"step":undefined} onClick={()=>jump(at)}><span aria-hidden="true">0{i+1}</span>{label}</button>
            <div className={S.chapterCopy}><strong>{title}</strong><p>{detail}</p></div>
          </li>)}
        </ol>
        <a className={S.cta} href="/workspace/">Try the sample register <span aria-hidden="true">↗</span></a>
      </div>
      <figure className={S.figure}>
        <svg ref={art} className={S.art} viewBox="0 -45 1254 1350" role="img" aria-label="Cutaway of a brick school building with its roof, classrooms, school office and foundation separated into layers.">
          <defs>
            <image id={prefix+"-campus-source"} href={image} width="1254" height="1254"/>
            {layers.map(([name,path],i)=><clipPath key={name} id={prefix+"-campus-"+i}><path d={path}/></clipPath>)}
          </defs>
          {layers.map(([name,,y],i)=><g key={name} data-campus-layer={name} transform={"translate(0 "+y+")"} clipPath={"url(#"+prefix+"-campus-"+i+")"}><use href={"#"+prefix+"-campus-source"}/></g>)}
        </svg>
        <img className={S.still} src={image} width="1254" height="1254" loading="lazy" alt="Cutaway of a layered brick school showing its rooms, roof and foundation."/>
        <figcaption><span>Campus cutaway</span><span>Illustration</span></figcaption>
      </figure>
    </div>
  </section>;
}
function stickyTop(section){return Number.parseFloat(getComputedStyle(section.querySelector("[data-campus-sticky]")).top)||0;}
