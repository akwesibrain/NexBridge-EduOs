"use client";
import {useEffect,useRef,useState} from "react";
import {overview,visibleQueue} from "./school-data.mjs";
import {industries} from "./modules.config.mjs";
import {mockApi,pendingQueue,summarize} from "./mock-api.mjs";
import ModuleView from "./module-view";
import styles from "./school-admin.module.css";
import OverviewBoard from "./overview-board";
import {NotificationBell} from "../../components/ui/notification-bell";
import {ExpandableDataRow} from "../../components/ui/expandable-data-row";
import {sidebarIcons,iconForModule} from "./sidebar-icons.mjs";
const S=styles;
const icons={bell:"M18 8a6 6 0 0 0-12 0c0 6-2 6-2 8h16c0-2-2-2-2-8m-8 12a2 2 0 0 0 4 0",grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", clock:"M12 7v6l4 2m5-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",school:"M2 9 12 3l10 6M4 11v9m16-9v9H4m5-1v-7h6v7",people:"M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a5 5 0 0 0-4-5M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-4a4 4 0 0 1 0 8",file:"M6 3h9l4 4v14H6zm4 7h5m-5 4h5m-5 4h5",arrow:"M4 12h15m-6-6 6 6-6 6",check:"m4 12 5 5L20 6",warn:"M12 8v5m0 3v.1M11 4 3 19h18L13 4z",menu:"M4 6h16M4 12h16M4 18h16",collapse:"M3 4h18v16H3zM9 4v16m7-11-3 3 3 3",expand:"M3 4h18v16H3zM9 4v16m4-11 3 3-3 3"};
const navGroups=[
["Workspace",[["","Overview","grid"],["insights","AI Intelligence","grid"],["institution","Institution","school"]]],
["Academics",[["admissions","Admissions","file"],["students","Students","people"],["teachers","Teachers","people"],["academics","Academics","file"],["examinations","Examinations & Results","file"],["attendance","Manual Attendance","clock"],["portals","Portals","people"]]],
["Operations",[["finance","Finance & Accounting","file"],["payroll","Staff & Payroll","people"],["pickup","Child Pickup","check"],["transport","Transport","grid"]]],
["Management",[["announcements","Announcements","file"],["reports","Reports & Analytics","grid"],["logs","Activity Logs","file"],["settings","Settings","school"]]],
];
const notificationReadKey="eduos.schoolAdmin.notificationRead";
const sidebarPreference="eduos.schoolAdmin.sidebarCollapsed";
const registerColumns=[{id:"status",label:"Register",value:item=>item.statusLabel},...["present","late","absent"].map((key,i)=>({id:key,label:["On time","Late","Absent"][i],value:item=>item.counts?.[key]??"—"}))];
const filters=["All open","Register due","Absence","Late arrival","Reviewed"];
function Icon({name,size=18}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={sidebarIcons[name]||icons[name]}/></svg>;}
const tone=row=>row==="Register due"?S.warning:row==="Absence"?S.urgent:S.info;
export default function SchoolAdmin({moduleId=""}){
const [level,setLevel]=useState("All classes"),[filter,setFilter]=useState("All open"),[query,setQuery]=useState(""),[active,setActive]=useState(null),[announcement,setAnnouncement]=useState(""),[nav,setNav]=useState(false);
const [collapsed,setCollapsed]=useState(false);
const mobileMenu=useRef(null);
const modal=useRef(null),noticeTitle=useRef(null),bellTrigger=useRef(null),bellOpener=useRef(false);
const [bellOpen,setBellOpen]=useState(false),[readIds,setReadIds]=useState(null);
useEffect(()=>{try{const stored=JSON.parse(sessionStorage.getItem(notificationReadKey)||"[]");setReadIds(Array.isArray(stored)?stored:[]);}catch{setReadIds([]);}},[]);
useEffect(()=>{if(readIds!==null)try{sessionStorage.setItem(notificationReadKey,JSON.stringify(readIds));}catch{}},[readIds]);
const [state,setState]=useState(mockApi.initial),[busy,setBusy]=useState(false);
useEffect(()=>{let keep=true;mockApi.read().then(s=>{if(keep)setState(s)}).catch(()=>{if(keep)setAnnouncement("Sample workspace could not load.")});return ()=>{keep=false};},[]);
useEffect(()=>{try{setCollapsed(window.localStorage.getItem(sidebarPreference)==="1");}catch{}},[]);
function toggleSidebar(){const next=!collapsed;setCollapsed(next);try{window.localStorage.setItem(sidebarPreference,next?"1":"0");}catch{}}
const classes=state.classes,reviewed=state.reviewed,queue=pendingQueue(state), totals=summarize(state), profile=industries.find(i=>i.id===state.profile.industry);
async function doAction(action,data){if(busy)return false;setBusy(true);try{const r=await mockApi.execute(action,data);setState(r.state);setAnnouncement(r.message);return true;}catch(e){setAnnouncement(e.message);return false;}finally{setBusy(false);}}
const rows=classes.filter(row=>level==="All classes"||row.level===level), summary=overview(rows);
const relevant=queue.filter(item=>rows.some(row=>row.id===item.classId));
const open=relevant.filter(item=>!reviewed.includes(item.id)).length;
const visible=visibleQueue(queue,rows,filter,reviewed,query);
const week=[92,96,94,98,summary.rate||0];
const registerItems=rows.map(row=>{
  const followups=queue.filter(item=>item.classId===row.id);
  const next=followups.find(item=>!reviewed.includes(item.id));
  return {id:row.id,user:{name:row.name,role:row.teacher},status:row.time?"active":"pending",statusLabel:row.time?"Submitted":"Not submitted",counts:row.time?row:null,metadataTitle:"Register details",metadataEntries:[{label:"Teacher",value:row.teacher},{label:"Level",value:row.level},{label:"Enrolled",value:row.enrolled},{label:"Submitted",value:row.time||"Not yet"}],activityTitle:"Register activity",recentActivity:[...(row.time?[{action:"Manual register submitted",timestamp:row.time}]:[]),...followups.map(item=>({action:item.title,timestamp:item.time+(reviewed.includes(item.id)?" · Reviewed":" · Open")}))],actions:[{id:"open-register",label:row.time?"View manual register":"Fill manual register",href:"/school-admin/modules/attendance/?class="+encodeURIComponent(row.id)},...(next?[{id:next.id,label:"Review next follow-up"}]:[])]};
});
const selected=active?classes.find(row=>row.id===active.classId):null;
function openNotifications(item=null,fromBell=false){bellOpener.current=fromBell;setBellOpen(false);setActive(item);setAnnouncement("");modal.current.showModal();requestAnimationFrame(()=>noticeTitle.current?.focus());}
function markNotifications(ids){setReadIds(previous=>[...new Set([...(previous||[]),...ids])]);}
const notifications=queue.map(item=>({id:item.id,message:item.title,timestamp:item.time,read:readIds?.includes(item.id)||false,action:()=>{markNotifications([item.id]);openNotifications(item,true);}}));
function backToNotifications(){setActive(null);requestAnimationFrame(()=>noticeTitle.current?.focus());}
function inspect(item){setAnnouncement("");setActive(item);requestAnimationFrame(()=>noticeTitle.current?.focus());}
async function markReviewed(){if(active&&await doAction("reviewFollowup",{id:active.id}))backToNotifications();}
function jump(){setNav(false);}
return <div className={S.shell+(moduleId?"":" "+S.overviewDense)+(collapsed?" "+S.collapsed:"")+(state.workspace.account.density==="Comfortable"?" "+S.comfortable:"")}>
<a href="#school-main" className={S.skip}>Skip to dashboard</a>
<aside className={nav?S.side+" "+S.expanded:S.side}>
<a className={S.brand} href="/"><b>N</b><span>NexBridge<small>EduOS · School Administration</small></span></a>
<div className={S.school}><div><Icon name="school" size={18}/></div><span><strong>{state.profile.name}</strong><small>Sample institution · {state.profile.campus}</small></span></div>
<nav id="school-admin-navigation" className={S.nav+" "+S.longNav} aria-label="School administration" onKeyDown={e=>{if(e.key==="Escape"&&nav&&mobileMenu.current?.getClientRects().length){setNav(false);mobileMenu.current.focus();}}}>{navGroups.map(([title,links])=><div key={title}><p className={S.groupTitle}>{title}</p>{links.map(([id,label,icon])=><a key={id} aria-current={id===moduleId?"page":undefined} href={id?"/school-admin/modules/"+id+"/":"/school-admin/"} onClick={jump} aria-label={label+(id==="pickup"&&!profile.pickup?" (off)":"")} title={label+(id==="pickup"&&!profile.pickup?" (off)":"")}><Icon name={iconForModule[id]||icon}/><span className={S.navLabel}>{label}</span>{id==="pickup"&&!profile.pickup&&<small>Off</small>}</a>)}</div>)}</nav>
<div className={S.sideFoot}><span>SA</span><div><strong>School administrator</strong><small>Preview role</small></div><button type="button" className={S.collapseButton} aria-label={collapsed?"Expand sidebar":"Collapse sidebar"} title={collapsed?"Expand sidebar":"Collapse sidebar"} aria-expanded={!collapsed} aria-controls="school-admin-navigation" onClick={toggleSidebar}><Icon name={collapsed?"expand":"collapse"} size={19}/></button></div>
</aside>
<main id="school-main" className={S.main}>
<header className={S.top}><div className={S.crumb}><button type="button" ref={mobileMenu} aria-label={nav?"Close school navigation":"Open school navigation"} aria-expanded={nav} aria-controls="school-admin-navigation" id="school-admin-menu" className={S.menu} onClick={()=>setNav(!nav)}><Icon name="menu"/></button><span>School office</span><span aria-hidden="true">/</span><strong>{moduleId?(navGroups.flatMap(g=>g[1]).find(l=>l[0]===moduleId)?.[1]||"Module"):"Overview"}</strong></div><div className={S.topActions}><span className={S.demo}><i/>Sample data</span><NotificationBell notifications={notifications} isOpen={bellOpen} onOpenChange={setBellOpen} onMarkAsRead={id=>markNotifications([id])} onMarkAllAsRead={()=>markNotifications(notifications.map(item=>item.id))} triggerRef={bellTrigger} footer={<button type="button" className={S.link} onClick={()=>openNotifications(null,true)}>Open follow-up queue <Icon name="arrow" size={15}/></button>}/></div></header>
<div className={S.content}>
{moduleId?<ModuleView key={moduleId} id={moduleId} state={state} act={doAction} busy={busy}/>:<>
<section className={S.intro}><div><span className={S.eyebrow}>{state.profile.name.toUpperCase()} · SCHOOL ADMIN</span><h1>School overview</h1><p>Start with attendance and the follow-ups that need the office.</p></div><div className={S.overviewActions}><a className={S.moduleBtn} href="/school-admin/modules/attendance/">Open manual register</a><div className={S.scope}><span>Sample school day · {profile.period} 1</span><label htmlFor="school-level">View classes</label><select id="school-level" value={level} onChange={e=>setLevel(e.target.value)}><option>All classes</option><option>Primary</option><option>Junior High</option></select></div></div></section>
<section className={S.metrics} aria-label="Attendance summary">
<div><span><Icon name="people"/>Learners enrolled</span><strong>{summary.enrolled}</strong><small>Across {summary.expected} classes in this view</small></div>
<div><span><Icon name="check"/>Attendance</span><strong>{summary.rate===null?"—":summary.rate+"%"}</strong><small>Present or late · submitted registers only</small></div>
<div><span><Icon name="file"/>Registers submitted</span><strong>{summary.submitted}<i> / {summary.expected}</i></strong><small>{summary.expected-summary.submitted} still due from classrooms</small></div>
<div><span><Icon name="warn"/>Open follow-ups</span><strong>{open}</strong><small>Items awaiting office review</small></div>
</section>
<OverviewBoard week={week} summary={summary} notices={state.notices} profile={profile} level={level}/><section className={S.quickFacts} aria-label="Other office priorities"><a href="/school-admin/modules/admissions/"><strong>{totals.applications} open applications</strong><span>Admissions</span></a><a href="/school-admin/modules/finance/"><strong>{new Intl.NumberFormat("en-GH",{style:"currency",currency:"GHS"}).format(totals.balance/100)} outstanding</strong><span>Sample fees</span></a><a href="/school-admin/modules/payroll/"><strong>{state.payroll.status}</strong><span>Sample payroll</span></a></section>
<section className={S.panel+" "+S.registers} id="school-registers"><div className={S.phead}><div><span className={S.eyebrow}>CLASSROOM TO OFFICE</span><h2>Class registers</h2></div><a className={S.link} href="/workspace/">Open teacher workspace <Icon name="arrow" size={16}/></a></div><ExpandableDataRow items={registerItems} label="Class registers" nameLabel="Class and teacher" columns={registerColumns} defaultExpandedIds={[]} onRowAction={id=>{const item=queue.find(entry=>entry.id===id);if(item)openNotifications(item);}}/></section>
</>}
{announcement&&<p className={S.statusLine} role="status">{announcement}</p>}
<footer className={S.footer}>Fictional institution and records. Changes stay in this browser tab’s demo session. No messages or payments are sent.</footer>
</div></main>
<dialog ref={modal} id="school-notifications" aria-labelledby="school-notifications-title" className={S.notifications} onClose={()=>{setActive(null);if(bellOpener.current){bellOpener.current=false;bellTrigger.current?.focus();}}}>
<div className={S.phead}><div><span className={S.eyebrow}>SCHOOL OFFICE</span><h2 id="school-notifications-title" tabIndex={-1} ref={noticeTitle}>Notifications</h2></div><span className={S.count}>{open} open</span><form method="dialog"><button type="submit" className={S.close}>Close</button></form></div>
{active ? (<div className={S.noticeDetail}><button type="button" className={S.link} onClick={backToNotifications}>← Back to notifications</button><div><span className={S.pill+" "+tone(active.kind)}>{active.kind}</span></div><h3>{active.title}</h3><p>{active.detail}</p><dl><div><dt>Class/group</dt><dd>{selected.name}</dd></div><div><dt>Assigned educator</dt><dd>{selected.teacher}</dd></div><div><dt>Logged</dt><dd>{active.time}</dd></div></dl><div className={S.dialogActions}><span>Notes an office review. Does not change the register.</span><button type="button" onClick={markReviewed} disabled={busy}>{reviewed.includes(active.id)?"Reopen follow-up":"Mark reviewed"}</button></div></div>) : (<><div className={S.controls}><label>Show<select value={filter} onChange={e=>setFilter(e.target.value)}>{filters.map(x=><option key={x}>{x}</option>)}</select></label><label>Find a class or issue<input type="search" placeholder="e.g. JHS 2A" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
<ul className={S.list}>{visible.map(item=><li key={item.id}><div className={S.itemIcon+" "+tone(item.kind)}><Icon name={item.kind==="Register due"?"clock":item.kind==="Absence"?"warn":"check"}/></div><div className={S.itemTitle}><strong>{item.title}</strong><span>{item.kind} · {item.time}{reviewed.includes(item.id)?" · Reviewed":""}</span></div><button aria-label={"Review: "+item.title} onClick={()=>inspect(item)}>Review <Icon name="arrow" size={15}/></button></li>)}</ul>
{!visible.length&&<div className={S.empty}><Icon name="check" size={26}/><b>No matching follow-ups</b><span>{query?"Try another class name or clear the search.":"Choose another filter or class group to see more."}</span></div>}
</>)}
{announcement&&<p className={S.statusLine} role="status">{announcement}</p>}</dialog>
</div>;
}
