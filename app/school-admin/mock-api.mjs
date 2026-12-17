import {classes,queue,overview} from "./school-data.mjs";
import {industries} from "./modules.config.mjs";
import {normalizeState,extendWorkspace} from "./workspace-controls.mjs";
export const mockPickupCode="482631";
const seed=()=>normalizeState({
profile:{name:"Ridgeview Academy",industry:"basic",campus:"Accra"},
applicants:[{id:"APP-014",name:"Sample learner 014",group:"Primary 5B",status:"In review"},{id:"APP-015",name:"Sample learner 015",group:"JHS 2A",status:"In review"},{id:"APP-016",name:"Sample learner 016",group:"Primary 5B",status:"Enrolled"}],
groups:[{id:"P5B",name:"Primary 5B",educator:"E. Asare"},{id:"J2A",name:"JHS 2A",educator:"D. Addo"}],
result:{name:"Sample learner 014",subject:"Mathematics",score:null,status:"Draft"},
classes:classes.map(x=>({...x})),reviewed:[], notices:[{title:'Sample staff briefing',body:'Meet in the school office at 14:30.',audience:'Teachers'}],logs:[],
ledger:[{id:"INV-003",label:"Sample tuition account",due:120000,paid:60000},{id:"INV-004",label:"Sample transport account",due:45000,paid:0}],
payroll:{period:"Sample period 1",staff:3,gross:1380000,deductions:160000,status:"Draft"},
pickup:{guardian:"Sample guardian 01",learner:"Sample learner 014",status:"Awaiting verification",failed:0,verifiedUntil:0,expiresAt:Date.now()+15*60000},
routes:[{id:"TR-01",name:"Spintex loop",departure:"15:10",learners:12,status:"Preparing"},{id:"TR-02",name:"East Legon loop",departure:"15:25",learners:9,status:"Preparing"}],
});
export function pendingQueue(state){const current=queue.filter(x=>!(x.kind==="Register due"&&state.classes.find(r=>r.id===x.classId)?.time));for(const row of state.classes){if(row.time!=="09:00")continue;for(const [kind,n] of [["Absence",row.absent],["Late arrival",row.late]])if(n)current.push({id:row.id+"-"+kind,kind,classId:row.id,title:row.name+": "+n+" "+kind.toLowerCase()+(n===1?"":"s"),detail:"From the manually submitted register. Review in the school office.",time:row.time});}return current;}
export function summarize(state){
const stats=overview(state.classes);
return {...stats,open:pendingQueue(state).filter(x=>!state.reviewed.includes(x.id)).length,applications:state.applicants.filter(x=>x.status==="In review").length,balance:state.ledger.reduce((n,x)=>n+x.due-x.paid,0)};
}
const idAt=(xs,id)=>{const x=xs.find(y=>y.id===id);if(!x)throw Error("Record not found in this preview.");return x;};
const short=(value,label)=>{const s=String(value??"").trim();if(!s||s.length>75)throw Error(label+" must be between 1 and 75 characters.");return s;};
const requireState=(ok,msg)=>{if(!ok)throw Error(msg);};
export function transition(before,action,data={},now=Date.now()){
 const s=normalizeState(JSON.parse(JSON.stringify(before)));let message="Sample record updated.";
 switch(action){
 case "saveProfile":
  requireState(industries.some(i=>i.id===data.industry),"Choose a supported education category.");
  s.profile={name:short(data.name,"Institution name"),campus:short(data.campus,"Campus"),industry:data.industry};break;
 case "addApplicant":
  requireState(s.groups.some(g=>g.name===data.group),"Choose an existing group.");
  s.applicants.push({id:"APP-"+String(14+s.applicants.length).padStart(3,"0"),name:short(data.name,"Applicant reference"),group:data.group,status:"In review"});break;
 case "decideApplicant":{
  const x=idAt(s.applicants,data.id);requireState(x.status==="In review"&&["Accepted","Waitlisted"].includes(data.status),"This application is no longer awaiting a decision.");x.status=data.status;break;}
 case "enrolApplicant":{
  const x=idAt(s.applicants,data.id);requireState(x.status==="Accepted","Accept the applicant before enrolment.");x.status="Enrolled";break;}
 case "addGroup":{
  const name=short(data.name,"Group name");requireState(!s.groups.some(g=>g.name.toLowerCase()===name.toLowerCase()),"That group already exists.");
  s.groups.push({id:"GR-"+(s.groups.length+1),name,educator:short(data.educator,"Educator reference")});break;}
 case "saveResult":
  requireState(s.result.status!=="Published","The sample result has already been published.");
  requireState(data.score!==""&&data.score!=null&&Number.isInteger(Number(data.score))&&Number(data.score)>=0&&Number(data.score)<=100,"Enter a whole-number mark from 0 to 100.");
  s.result.score=Number(data.score);s.result.status="Ready for review";break;
 case "publishResult":
  requireState(s.result.status==="Ready for review","Enter a score before publishing.");s.result.status="Published";message="Sample result published in the learner preview.";break;
 case "submitRegister":{
  const c=idAt(s.classes,data.id);requireState(!c.time,"This register has already been submitted.");
  const statuses=data.statuses;
  requireState(Array.isArray(statuses)&&statuses.length===c.enrolled&&statuses.every(x=>["Present","Late","Absent"].includes(x)),"Mark every learner before submitting.");
  c.present=statuses.filter(x=>x==="Present").length;c.late=statuses.filter(x=>x==="Late").length;c.absent=statuses.filter(x=>x==="Absent").length;c.time="09:00";message="Manual register saved. The overview has updated.";break;}
 case "reviewFollowup":
  requireState(pendingQueue(s).some(x=>x.id===data.id),"This follow-up is no longer open.");
  s.reviewed=s.reviewed.includes(data.id)?s.reviewed.filter(x=>x!==data.id):[...s.reviewed,data.id];break;
 case "recordPayment":{
  const x=idAt(s.ledger,data.id);const raw=String(data.amount??"").trim();
  requireState(/^\d{1,6}(\.\d{1,2})?$/.test(raw),"Enter a positive amount with up to two decimal places.");
  const p=Math.round(Number(raw)*100);requireState(p>0&&p<=x.due-x.paid,"Payment must be positive and cannot exceed the balance.");
  x.paid+=p;s.workspace.receipts.unshift({id:"RCT-"+(s.workspace.receipts.length+1),invoice:x.id,amount:p,at:new Date(now).toISOString()});message="Sample payment recorded. No money moved.";break;}
 case "reviewPayroll":
  requireState(s.payroll.status==="Draft","Payroll is no longer in draft.");s.payroll.status="Reviewed";break;
 case "approvePayroll":
  requireState(s.payroll.status==="Reviewed","Review the payroll before approval.");s.payroll.status="Approved";message="Sample payroll approved. No payout took place.";break;
 case "verifyPickup":{
  const x=s.pickup;requireState(industries.find(i=>i.id===s.profile.industry)?.pickup,"Pickup is inactive for this profile.");
  requireState(["Awaiting verification","Code verified"].includes(x.status)&&x.failed<3&&now<x.expiresAt,"The sample code is expired, locked, or already used.");
  if(String(data.code).trim()!==mockPickupCode){x.failed++;x.verifiedUntil=0;message=x.failed===3?"Three failed attempts. Sample code locked.":"Code did not match.";break;}
  x.status="Code verified";x.verifiedUntil=now+2*60000;message="Code verified. Check the named adult in person before release.";break;}
 case "confirmPickup":{
  const x=s.pickup;requireState(industries.find(i=>i.id===s.profile.industry)?.pickup&&x.status==="Code verified"&&x.failed<3&&now<x.expiresAt&&now<x.verifiedUntil&&data.checked===true,"A current verified code and a manual identity check are required.");
  x.status="Released";x.verifiedUntil=0;x.releasedAt=new Date(now).toISOString();message="Fictional handover logged. No notification sent.";break;}
 case "publishNotice":{
  requireState(["Parents","Learners","Teachers"].includes(data.audience),"Choose a portal audience.");
  const body=String(data.body??"").trim();requireState(body.length>0&&body.length<=280,"Use between 1 and 280 characters.");
  s.notices.unshift({title:short(data.title,"Announcement title"),body,audience:data.audience});message="Announcement added to the sample portal only.";break;}
 case "readyRoute":{
  const x=idAt(s.routes,data.id);requireState(x.status==="Preparing","Route is already marked ready.");x.status="Ready";break;}
 default: {const extra=extendWorkspace(s,action,data,now);if(extra===null)throw Error("Unknown demo action.");message=extra;}
 }
 s.logs.unshift({action,at:new Date(now).toISOString()});s.logs=s.logs.slice(0,50);
 return {state:s,message};
}
export function answerQuestion(s,question){const a=summarize(s);switch(question){
case "attendance":return a.rate===null?"No class registers have been submitted.":a.rate+"% attendance across "+a.submitted+" submitted registers. "+(a.expected-a.submitted)+" are still due.";
case "admissions":return a.applications+" sample applications are awaiting a decision.";
case "finance":return "GH₵"+(a.balance/100).toFixed(2)+" remains outstanding in the sample ledger.";
default:throw Error("Select a sample question.");}}
let fallback;
const key="nexbridge.eduos.school-demo.v1";
const get=()=>{if(typeof window==="undefined") return seed();try{const saved=sessionStorage.getItem(key);if(saved)return normalizeState(JSON.parse(saved));const s=fallback||seed();sessionStorage.setItem(key,JSON.stringify(s));return s;}catch{return fallback||(fallback=seed());}};
export const mockApi={
 initial:seed,
 async read(){return get();},
 async execute(action,data){const r=transition(get(),action,data);fallback=r.state;if(typeof window!=="undefined")try{sessionStorage.setItem(key,JSON.stringify(r.state));}catch{}return r;},
 async ask(question){return {answer:answerQuestion(get(),question)};}
};
