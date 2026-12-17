"use client";
import {useState} from "react";
import "./operations-desk.css";

const cases=[
 {id:"SUP-024",severity:"High",category:"Onboarding",title:"Class roster import needs review",school:"Koru Coast Academy",market:"Côte d’Ivoire",product:"EduOS Core",description:"The sample school is onboarding. A duplicate learner reference stopped the roster import before records were added.",next:"Review the import issue with the school team before asking them to retry.",view:"Support",query:"EDU-024",cta:"Open support ticket"},
 {id:"OPS-008",severity:"Watch",category:"System health",title:"Notification delivery is running slowly",school:"Platform-wide",market:"All markets",product:"EduOS Operations",description:"The sample notification queue is taking longer to process messages. No delivery failure is recorded in this demo.",next:"Check queue response times and recent status before escalating.",view:"Operations",query:"Notification queue",cta:"Inspect notification queue"},
 {id:"BIL-011",severity:"Watch",category:"Billing",title:"Subscription renewal needs a check",school:"Bayside Learning Centre",market:"Ghana",product:"EduOS Core",description:"The school’s next renewal is marked Due in the sample billing list.",next:"Confirm the renewal status before contacting the school. No billing action has been taken.",view:"Subscriptions",query:"Bayside Learning Centre",cta:"Open subscription"},
];
export default function OperationsDesk({open,reviewed,setReviewed,initialCase=""}){
 const [filter,setFilter]=useState(reviewed.includes(initialCase)?"Reviewed":"Open");
 const [selected,setSelected]=useState(initialCase||cases[0].id);
 const [notice,setNotice]=useState("");
 const visible=cases.filter(item=>filter==="Open"?!reviewed.includes(item.id):reviewed.includes(item.id));
 const current=visible.find(item=>item.id===selected)||visible[0];
 const openCount=cases.length-reviewed.length;
 const urgentCount=cases.filter(item=>item.severity==="High"&&!reviewed.includes(item.id)).length;
 const watchCount=openCount-urgentCount;
 function toggleReview(item){
  const already=reviewed.includes(item.id);
  setReviewed(previous=>already?previous.filter(id=>id!==item.id):[...previous,item.id]);
  setNotice(item.id+(already?" moved back to Open.":" moved to Reviewed.")+" This only changes the demo queue.");
 }
 return <div className="ops-desk">
 <section className="ops-lead" aria-labelledby="ops-focus">
 <div className="ops-lead-copy"><p className="ops-kicker">NEXBRIDGE / OPERATIONS DESK</p><h2 id="ops-focus">What needs attention?</h2><p>Start with the schools and services that need a decision.</p></div>
 <div className="ops-tally" aria-label="Queue summary"><div><strong>{urgentCount}</strong><span><i data-tone="high"/>High priority</span></div><div><strong>{watchCount}</strong><span><i data-tone="watch"/>Needs a check</span></div><div><strong>{reviewed.length}</strong><span><i data-tone="reviewed"/>Reviewed</span></div></div>
 <svg className="ops-decor" viewBox="0 0 700 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#82aaff"><circle cx="590" cy="151" r="63"/><circle cx="590" cy="151" r="93"/><circle cx="590" cy="151" r="126"/><circle cx="590" cy="151" r="160"/><path d="M318 183h108l30-32h134m-83 0 50-52h131M394 235l58-53h112l26-31m-28 28 61 61h79"/></g><circle r="4" cx="590" cy="151" fill="#9efada"/><circle r="4" cx="456" cy="151" fill="#a8bdff"/><circle r="4" cx="557" cy="99" fill="#a8bdff"/></svg>
 </section>
 <section className="ops-triage" aria-labelledby="ops-queue-heading">
 <div className="ops-section-head"><div><p className="ops-kicker">01 / REVIEW QUEUE</p><h2 id="ops-queue-heading">Operations inbox</h2><p>Choose a case to see who’s affected and the recommended next step.</p></div><div className="ops-control" aria-label="Filter cases">{["Open","Reviewed"].map(tab=><button type="button" key={tab} aria-pressed={filter===tab} onClick={()=>setFilter(tab)}>{tab} <span>{tab==="Open"?openCount:reviewed.length}</span></button>)}</div></div>
 <div className="ops-inbox"><div className="ops-cases" aria-label={filter+" cases"}>{visible.length?visible.map(item=><button className="ops-case" type="button" key={item.id} aria-pressed={current.id===item.id} onClick={()=>setSelected(item.id)}><span className="ops-case-line"><span className="ops-severity" data-tone={item.severity.toLowerCase()}>{item.severity}</span><span>{item.id} · {item.category}</span></span><strong>{item.title}</strong><small>{item.school} · {item.market}</small></button>):<p className="ops-empty">{filter==="Open"?"All sample cases have been reviewed.":"Cases you mark as reviewed will appear here."}</p>}</div>
 {current?<article className="ops-detail" aria-labelledby="ops-case-title"><div className="ops-case-line"><span className="ops-severity" data-tone={current.severity.toLowerCase()}>{current.severity}</span><span>{current.id}</span></div><h3 id="ops-case-title">{current.title}</h3><p>{current.description}</p><dl><div><dt>Affected</dt><dd>{current.school}</dd></div><div><dt>Product</dt><dd>{current.product}</dd></div></dl><div className="ops-next"><b>Recommended next step</b><p>{current.next}</p></div><div className="ops-actions"><button type="button" onClick={()=>open(current.view,current.query)}>{current.cta} <span aria-hidden="true">↗</span></button><button type="button" onClick={()=>toggleReview(current)}>{filter==="Open"?"Mark reviewed":"Move back to Open"}</button></div></article>:<div className="ops-detail ops-empty-detail"><h3>No {filter.toLowerCase()} cases</h3><p>Switch queue tabs to see the remaining cases.</p></div>}
 </div><p className="ops-status" role="status">{notice}</p>
 </section>
 <section className="ops-context" aria-label="Platform snapshot"><div><p className="ops-kicker">02 / PLATFORM SNAPSHOT</p><h2>The wider picture</h2></div><div className="ops-stripe"><button onClick={()=>open("Institutions")}><small>Active institutions</small><strong>128</strong></button><button onClick={()=>open("Products")}><small>Using Manual Attendance</small><strong>106</strong></button><button onClick={()=>open("Subscriptions")}><small>Active subscriptions</small><strong>112</strong></button><button onClick={()=>open("Analytics")}><small>Charts and regional reach</small><strong>View analytics <span aria-hidden="true">↗</span></strong></button></div></section>
 </div>;
}
