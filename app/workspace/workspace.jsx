"use client";
import {useMemo,useState} from "react";
import "./workspace.css";
const paths={grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8",check:"m5 12 4 4L19 6",clock:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M12 6v6l4 2",arrow:"M4 12h15m-6-6 6 6-6 6",back:"M20 12H5m6 6-6-6 6-6",book:"M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15",menu:"M4 6h16M4 12h16M4 18h16",calendar:"M3 5h18v16H3zM7 3v4m10-4v4M3 10h18",mark:"m2 5 10-3 10 3-10 3-10-3zm2 4 6 2v10l-6-3zM14 11l6-2v9l-6 3z",search:"M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16m6-2 4 4",cross:"m6 6 12 12M18 6 6 18"};
function Icon({name,size=19}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>}
const roster=[
["Ama Owusu","Basic 6A","Present"],["Kojo Boateng","Basic 6A","Late"],["Esi Mensah","Basic 6A","Absent"],["Yaa Asare","Basic 6A","Present"],["Kofi Addo","Basic 6A","Present"],["Nana Adjei","Basic 6A","Present"],["Akua Nyarko","Basic 6B","Present"],["Kwame Ofori","Basic 6B","Present"],["Adwoa Bediako","Basic 6B","Late"],["Yaw Appiah","Basic 6B","Present"],["Abena Tetteh","JHS 1A","Present"],["Kweku Danso","JHS 1A","Absent"],["Afia Sarpong","JHS 1A","Present"],["Fiifi Arthur","JHS 1A","Present"]
].map(([name,group,status],i)=>({id:i+101,name,group,status}));
const groups=[["Basic 6A","Upper primary","Ms. D. Osei"],["Basic 6B","Upper primary","Mr. E. Quaye"],["JHS 1A","Junior high","Ms. A. Aidoo"]];
const states=["Present","Late","Absent"];
const tabs=[["Overview","grid"],["Attendance","check"],["Classes","book"]];
function initials(name){return name.split(" ").map(x=>x[0]).join("")}
function Badge({status}){return <span className={"ew-badge ew-"+status.toLowerCase()}><i/>{status}</span>}
export default function Workspace(){
const [view,setView]=useState("Overview"),[menu,setMenu]=useState(false),[records,setRecords]=useState(roster),[group,setGroup]=useState("All classes"),[filter,setFilter]=useState("All statuses"),[query,setQuery]=useState(""),[draft,setDraft]=useState({}),[notice,setNotice]=useState("");
const totals=Object.fromEntries(states.map(s=>[s,records.filter(r=>r.status===s).length]));
const percentage=Math.round((totals.Present+totals.Late)/records.length*100);
const exceptions=records.filter(r=>r.status!=="Present");
const changeCount=Object.keys(draft).length;
const filtered=useMemo(()=>records.filter(r=>(group==="All classes"||r.group===group)&&(filter==="All statuses"||r.status===filter)&&r.name.toLowerCase().includes(query.trim().toLowerCase())),[records,group,filter,query]);
function open(next,options={}){setView(next);setMenu(false);setNotice("");if(next==="Attendance"){setGroup(options.group||"All classes");setFilter(options.filter||"All statuses");setQuery("")}}
function change(id,status){setDraft(old=>{const next={...old};if(records.find(r=>r.id===id)?.status===status)delete next[id];else next[id]=status;return next});setNotice("")}
function submit(){setRecords(old=>old.map(r=>draft[r.id]?{...r,status:draft[r.id]}:r));setNotice(changeCount+" attendance "+(changeCount===1?"change saved.":"changes saved."));setDraft({})}
return <div className="ew"><a className="ew-skip" href="#workspace-main">Skip to workspace</a>
<div className={"ew-shell"+(menu?" ew-menu-open":"")}>
<aside className="ew-side" id="ew-navigation" aria-label="Workspace navigation">
<a className="ew-brand" href="/"><span><Icon name="mark" size={23}/></span><b>NexBridge <strong>EduOS</strong></b></a>
<div className="ew-school"><span>SL</span><div><b>Sample Learning School</b><small>Demonstration workspace</small></div></div>
<p className="ew-caption">SCHOOL WORKSPACE</p>
<nav className="ew-nav">{tabs.map(([label,icon])=><button type="button" key={label} aria-current={view===label?"page":undefined} onClick={()=>open(label)}><Icon name={icon}/>{label}</button>)}</nav>
<div className="ew-sidebar-note"><b>Fictional demo</b><p>Changes stay in this browser session. No student information is collected.</p></div>
<a className="ew-return" href="/"><Icon name="back" size={17}/> Back to landing page</a>
</aside>
<div className="ew-body">
<header className="ew-top"><button type="button" className="ew-menu" aria-controls="ew-navigation" aria-expanded={menu} aria-label={menu?"Close menu":"Open menu"} onClick={()=>setMenu(!menu)}><Icon name={menu?"cross":"menu"}/></button><span className="ew-crumb"><span>School workspace</span><b>{view}</b></span><div className="ew-admin"><span className="ew-demo">DEMO DATA</span><span className="ew-user">AO</span><span className="ew-role"><b>School office</b><small>Administrator view</small></span></div></header>
<main className="ew-main" id="workspace-main" tabIndex={-1}>
{view==="Overview"&&<>
<section className="ew-intro"><div><p className="ew-eyebrow"><span/> DAILY OPERATIONS</p><h1>The school day at a glance</h1><p className="ew-lead">See who’s in, who’s late and who still needs a check-in.</p></div><span className="ew-date"><Icon name="calendar" size={17}/> Sample morning session</span></section>
<section className="ew-feature"><div><span className="ew-feature-tag">MANUAL ATTENDANCE / MORNING REGISTER</span><h2>From the classroom<br/>to the school office.</h2><p>Review attendance across all classes before making follow-up calls.</p><button className="ew-primary" onClick={()=>open("Attendance")}>Open attendance <Icon name="arrow" size={18}/></button></div><div className="ew-instrument" aria-label={percentage+" percent checked in"}><span className="ew-ring" style={{"--pct":percentage+"%"}}><span><b>{percentage}%</b><small>CHECKED IN</small></span></span><small>{totals.Present+totals.Late} of {records.length} learners recorded present or late</small></div></section>
<section className="ew-stats" aria-label="Attendance totals">{[["Present","check","On time"],["Late","clock","Arrived after roll call"],["Absent","users","Not yet checked in"]].map(([status,icon,note])=><button type="button" className="ew-stat" key={status} onClick={()=>open("Attendance",{filter:status})}><span className={"ew-stat-icon "+status.toLowerCase()}><Icon name={icon} size={18}/></span><span><small>{status}</small><b>{totals[status]}</b><small>{note}</small></span><Icon name="arrow" size={16}/></button>)}</section>
<section className="ew-panel"><div className="ew-panel-head"><div><h2>Needs a check-in</h2><p>Late and absent learners from the saved register.</p></div><button className="ew-text-btn" onClick={()=>open("Attendance")}>View register <Icon name="arrow" size={16}/></button></div>
{exceptions.length?<ul className="ew-exceptions">{exceptions.map(r=><li key={r.id}><span className="ew-avatar">{initials(r.name)}</span><div><b>{r.name}</b><small>{r.group}</small></div><Badge status={r.status}/></li>)}</ul>:<p className="ew-empty">Everyone in the sample register is present.</p>}</section>
</>}
{view==="Attendance"&&<>
<section className="ew-intro"><div><p className="ew-eyebrow"><span/> MANUAL ATTENDANCE</p><h1>Morning attendance</h1><p className="ew-lead">Find a learner or class, update the register, then save for the office overview.</p></div><span className="ew-date"><Icon name="calendar" size={17}/> Sample morning session</span></section>
<section className="ew-panel ew-register"><div className="ew-panel-head"><div><h2>Learner register</h2><p>{filtered.length} of {records.length} sample learners</p></div><button className="ew-primary" type="button" disabled={!changeCount} onClick={submit}>Save changes{changeCount?" ("+changeCount+")":""} <Icon name="check" size={17}/></button></div>
<div className="ew-filters"><label className="ew-search"><Icon name="search" size={17}/><input aria-label="Search learners" placeholder="Search learners" value={query} onChange={e=>setQuery(e.target.value)}/></label>
<label>Class <select value={group} onChange={e=>setGroup(e.target.value)}><option>All classes</option>{groups.map(([g])=><option key={g}>{g}</option>)}</select></label>
<label>Status <select value={filter} onChange={e=>setFilter(e.target.value)}><option>All statuses</option>{states.map(s=><option key={s}>{s}</option>)}</select></label></div>
<p className="ew-live" role="status">{notice||(changeCount?changeCount+" unsaved "+(changeCount===1?"change":"changes"):"")}</p>
{filtered.length?<div className="ew-table-wrap"><table><thead><tr><th>Learner</th><th>Class</th><th>Attendance</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><th scope="row"><span className="ew-avatar">{initials(r.name)}</span><span>{r.name}</span></th><td>{r.group}</td><td><select className={"ew-status ew-"+(draft[r.id]||r.status).toLowerCase()} aria-label={"Attendance for "+r.name} value={draft[r.id]||r.status} onChange={e=>change(r.id,e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>:<p className="ew-empty">No learners match those filters. Try another name, class or status.</p>}</section>
</>}
{view==="Classes"&&<>
<section className="ew-intro"><div><p className="ew-eyebrow"><span/> ACADEMIC STRUCTURE</p><h1>Classes</h1><p className="ew-lead">See who leads each demo class and open its morning register.</p></div></section><div className="ew-class-grid">{groups.map(([g,level,teacher])=>{const rows=records.filter(r=>r.group===g);return <article className="ew-panel ew-class" key={g}><span className="ew-stat-icon present"><Icon name="book"/></span><p className="ew-eyebrow">{level}</p><h2>{g}</h2><p>{teacher} · {rows.length} learners</p><p className="ew-class-check">{rows.filter(r=>r.status!=="Absent").length} of {rows.length} checked in</p><button className="ew-text-btn" onClick={()=>open("Attendance",{group:g})}>Open class register <Icon name="arrow" size={17}/></button></article>})}</div></>}
<footer className="ew-footer">NexBridge Technology <span>Sample workspace · No backend connected</span></footer>
</main></div></div></div>
}
