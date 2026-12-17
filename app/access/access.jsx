"use client";

import {useEffect,useState} from "react";
import "./access.css";

function SchoolMark(){
 return <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><path d="M4 13 24 4l20 9-20 9L4 13Zm7 8 13 6 13-6v12c-7 5-19 5-26 0V21Z" fill="currentColor"/><path d="M42 16v15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>;
}
function GoogleMark(){
 return <svg className="access-google-mark" viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.8 7.18l7.73 6C44.38 38.03 46.98 31.89 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59C10.05 27.14 9.77 25.6 9.77 24c0-1.6.28-3.14.76-4.59l-7.98-6.19A23.86 23.86 0 0 0 0 24c0 3.88.92 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.92-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.19 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>;
}
export default function Access({signup=false}){
 const [show,setShow]=useState(false),[ready,setReady]=useState(false),[notice,setNotice]=useState({text:"",n:0});
 useEffect(()=>setReady(true),[]);
 function inform(text){setNotice(previous=>({text,n:previous.n+1}));}
 function submit(event){
  event.preventDefault();
  if(signup){
   const field=event.currentTarget.querySelector("#access-phone");
   const value=field.value.trim();
   const digits=value.replace(/[^0-9]/g,"");
   if(!/^\+?[0-9().\s-]+$/.test(value)||digits.length<7||digits.length>15){
    field.setCustomValidity("Enter a valid phone number, including the country code if needed.");
    field.reportValidity();return;
   }
  }
  event.currentTarget.reset();setShow(false);
  inform(signup?"This preview did not create an account. Registration needs the EduOS backend.":"This preview did not sign you in. Account access needs the EduOS backend.");
 }
 return <main className="access-page">
  <div className="access-top"><a href="/"><span aria-hidden="true">&#8592;</span> Back to EduOS</a><span>NEXBRIDGE EDUOS</span></div>
  <div className="access-shell">
   <aside className="access-brand" aria-label="About NexBridge EduOS">
    <div className="access-brand-content">
     <div className="access-emblem"><SchoolMark/></div>
     <p className="access-eyebrow">NEXBRIDGE TECHNOLOGY</p>
     <p className="access-brand-title">NexBridge EduOS</p>
     <p className="access-brand-description">Attendance, classes and school operations in one workspace.</p>
     <a className="access-preview" href="/workspace/">Explore the demo <span aria-hidden="true">&#8599;</span></a>
    </div>
    <p className="access-side-note">SCHOOL &amp; CAMPUS MANAGEMENT</p>
   </aside>
   <section className="access-panel" aria-labelledby="access-title">
    <div className="access-panel-content">
     <p className="access-kicker">{signup?"NEW TO EDUOS":"SCHOOL WORKSPACE"}</p>
     <h1 id="access-title">{signup?"Create an account":"Welcome back"}</h1>
     <p className="access-lead">{signup?"Enter your school and contact details.":"Sign in to your EduOS workspace."}</p>
     <p className="access-preview-note" id="access-demo-note">Preview only. Use sample details, not a real password.</p>
     <form className="access-form" onSubmit={submit} aria-describedby="access-demo-note">
      {signup&&<div className="access-field"><label htmlFor="access-school">School name</label><input id="access-school" type="text" autoComplete="organization" placeholder="Enter your school name" required maxLength={150}/></div>}
      {signup&&<div className="access-field"><label htmlFor="access-name">Contact full name</label><input id="access-name" autoComplete="name" placeholder="e.g. Ama Mensah" required maxLength={100}/></div>}
      <div className="access-field"><label htmlFor="access-email">{signup?"Work email":"Email address"}</label><input type="email" id="access-email" autoComplete={signup?"email":"username"} placeholder="you@school.edu" required maxLength={254}/></div>
      {!signup&&<div className="access-field"><label htmlFor="access-school">School name</label><input id="access-school" type="text" autoComplete="organization" placeholder="Enter your school name" required maxLength={150}/></div>}
      {signup&&<div className="access-field"><label htmlFor="access-phone">Phone number</label><input id="access-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+233 24 000 0000" aria-describedby="access-phone-note" required maxLength={24} onInput={event=>event.currentTarget.setCustomValidity("")}/><small className="access-field-note" id="access-phone-note">SMS verification is not connected in this preview.</small></div>}
      <div className="access-field"><label htmlFor="access-password">Password</label><div className="access-password"><input type={show?"text":"password"} id="access-password" autoComplete={signup?"new-password":"current-password"} placeholder={signup?"At least 8 characters":"Enter your password"} required minLength={signup?8:undefined} maxLength={128}/><button type="button" onClick={()=>setShow(value=>!value)} aria-controls="access-password" aria-label={show?"Hide password":"Show password"}>{show?"Hide":"Show"}</button></div></div>
      {!signup&&<button type="button" className="access-forgot" onClick={()=>inform("Password reset isn’t available in this preview. For a school-managed account, contact your school administrator.")}>Forgot password?</button>}
      <button type="submit" className="access-primary" disabled={!ready}>{signup?"Create account":"Sign in"} <span aria-hidden="true">&#8594;</span></button>
     </form>
     <div className="access-divider" aria-hidden="true">or</div>
     <button type="button" className="access-google" onClick={()=>inform("Google sign-in isn’t connected in this preview. No Google account information was requested.")}><GoogleMark/>{signup?"Sign up with Google":"Sign in with Google"}</button>
     <div className="access-notice" role="status" aria-atomic="true">{notice.text&&<p key={notice.n}>{notice.text}</p>}</div>
     <p className="access-switch">{signup?<>Already have an account? <a href="/sign-in/">Sign in</a></>:<>New to EduOS? <a href="/sign-up/">Create an account</a></>}</p>
    </div>
   </section>
  </div>
 </main>;
}
