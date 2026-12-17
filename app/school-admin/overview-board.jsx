/* Original EduOS implementation. Layout reference: Tanmoy / UI Lib MasterX school-dashboard previews. */
import {useRef,useState} from "react";
import {WaveTransition} from "../../components/ui/wave-transition";
import S from "./school-admin.module.css";
const plotX=i=>40+i*134;
export default function OverviewBoard({week,summary,notices,profile,level}){
const [breakdown,setBreakdown]=useState(false), trigger=useRef(null);
const labels=["Mon","Tue","Wed","Thu","Today"];
const values=week.slice(0,4).concat(summary.rate);
const floor=Math.max(0,Math.min(85,Math.floor(Math.min(...values.filter(n=>n!==null))/5)*5));
const plotY=n=>130-((n-floor)/(100-floor))*106;
const scale=[100,Math.round(100-(100-floor)/3),Math.round(100-(100-floor)*2/3),floor];
const history=values.map((n,i)=>n===null?null:[plotX(i),plotY(n)]).filter(Boolean);
const route=history.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" ");
const area=route+" L"+history.at(-1)[0]+" 130 L"+history[0][0]+" 130 Z";
const progress=summary.expected?Math.round(summary.submitted*100/summary.expected):0;
const circumference=2*Math.PI*42;
return <>
<div className={S.referenceBoard}>
<section className={S.panel+" "+S.reportPanel} aria-labelledby="edu-attendance-trend">
 <div className={S.phead}><div><span className={S.eyebrow}>WEEK AT A GLANCE</span><h2 id="edu-attendance-trend">Attendance trend</h2></div><button type="button" ref={trigger} className={S.trendSwitch} aria-controls="edu-trend-views" aria-pressed={breakdown} onClick={()=>setBreakdown(value=>!value)}>Today’s breakdown</button></div>
 <WaveTransition id="edu-trend-views" data-view={breakdown?"breakdown":"trend"} revealed={breakdown} source={trigger} type="center" palette="rainbow" duration={0.65} revealedContent={<div className={S.trendBreakdown}><h3>Today’s attendance breakdown</h3><p>Submitted class registers only.</p><dl><div><dt>On time</dt><dd>{summary.present}</dd></div><div><dt>Late</dt><dd>{summary.late}</dd></div><div><dt>Absent</dt><dd>{summary.absent}</dd></div></dl></div>}>
 <div className={S.chartIntro}><strong>{summary.rate===null?"—":summary.rate+"%"}</strong><span>Today · {level==="All classes"?"all classes":level}</span></div>
 <svg className={S.trendSvg} viewBox="0 0 610 156" role="img" aria-label={"Sample attendance by day: "+values.map((n,i)=>labels[i]+" "+(n===null?"not available":n+" percent")).join(", ")}>
 <defs><linearGradient id="edu-trend-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3569ea" stopOpacity=".19"/><stop offset="100%" stopColor="#3569ea" stopOpacity="0"/></linearGradient></defs>
 {scale.map(n=><g key={n}><line x1="38" y1={plotY(n)} x2="600" y2={plotY(n)} stroke="#e1e9f5" strokeDasharray={n===floor?"0":"4 5"}/><text x="2" y={plotY(n)+4} className={S.chartLabel}>{n}%</text></g>)}
 <path d={area} fill="url(#edu-trend-fill)"/>
 <path d={route} fill="none" stroke="#2558da" strokeWidth="3" strokeLinejoin="round"/>
 {history.map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i===4?6:4} fill="#fff" stroke="#2558da" strokeWidth="2.5"><title>{labels[i]+": "+values[i]+"%"}</title></circle>)}
 {labels.map((d,i)=><text key={d} x={plotX(i)+2} y="151" textAnchor={i===0?"start":"middle"} className={S.chartLabel}>{d}</text>)}
 </svg>
 <p className={S.chartNote}>Mon–Thu use school-wide sample figures. Today reflects the selected group’s submitted registers. Chart starts at {floor}%.</p>
 </WaveTransition>
</section>
<section className={S.panel+" "+S.reportPanel} aria-labelledby="edu-register-progress">
 <div className={S.phead}><div><span className={S.eyebrow}>TODAY’S OPERATIONS</span><h2 id="edu-register-progress">Register submissions</h2></div></div>
 <div className={S.registerSummary}><div className={S.donut}>
 <svg viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="52" r="42" fill="none" stroke="#eaf0fc" strokeWidth="10"/><circle cx="52" cy="52" r="42" fill="none" stroke="#2558da" strokeWidth="10" strokeLinecap="round" strokeDasharray={(circumference*progress/100)+" "+circumference} transform="rotate(-90 52 52)"/></svg><strong>{progress}%</strong></div>
 <dl><div><dt><i/>Submitted</dt><dd>{summary.submitted}</dd></div><div><dt><i/>Still due</dt><dd>{summary.expected-summary.submitted}</dd></div><div><dt>Records in</dt><dd>{summary.recorded}</dd></div></dl></div>
 <a className={S.link} href="/school-admin/modules/attendance/">Open manual attendance <span aria-hidden="true">→</span></a>
</section>
</div>
<div className={S.referenceNotices}>
<section className={S.panel} aria-labelledby="edu-notices-title">
 <div className={S.phead}><h2 id="edu-notices-title">Notice board</h2><a href="/school-admin/modules/announcements/" className={S.link}>Announcements <span aria-hidden="true">→</span></a></div>
 <ul className={S.noticeList}>{notices.slice(0,3).map((n,i)=><li key={i}><strong>{n.title}</strong><p>{n.body}</p><span>{n.audience}</span></li>)}</ul>
 {!notices.length&&<p>No sample announcements yet.</p>}
</section>
<section className={S.panel} aria-labelledby="edu-window-title"><div className={S.phead}><h2 id="edu-window-title">Today’s office checklist</h2><span className={S.chartTag}>{profile.period} 1</span></div>
 <ol className={S.officeList}><li><span>01</span><div><strong>Check missing registers</strong><small>{summary.expected-summary.submitted} still due in this group</small></div><a href="/school-admin/modules/attendance/" className={S.link}>Register</a></li><li><span>02</span><div><strong>Confirm recorded attendance</strong><small>{summary.late} late · {summary.absent} absent</small></div><a href="#school-registers" className={S.link}>View</a></li><li><span>03</span><div><strong>Prepare the office summary</strong><small>Download today’s sample figures</small></div><a href="/school-admin/modules/reports/" className={S.link}>Reports</a></li></ol>
</section>
</div>
</>;
}
