export const industries=[
["early-childhood","Early Childhood Education","Term","Group","Educator",true],["basic","Basic Education","Term","Class","Teacher",true],["secondary","Secondary Education","Term","Class","Teacher",true],["tertiary","Tertiary Education","Semester","Programme","Lecturer",false],["tvet","Technical and Vocational Education (TVET)","Training period","Cohort","Instructor",false],["health","Health and Medical Education","Semester","Programme","Clinical instructor",false],["technology","Technology Education","Training period","Cohort","Instructor",false],["professional","Professional Education","Session","Cohort","Facilitator",false],["transport-aviation","Transportation and Aviation Education","Training period","Cohort","Instructor",false],["religious","Religious Education","Term","Group","Educator",false],["special","Special Education","Term","Group","Educator",true],["arts","Creative Arts Education","Session","Cohort","Instructor",false],["sports","Sports Education","Season","Squad","Coach",false],["languages","Language Education","Session","Group","Tutor",false],["online","Online and Distance Education","Session","Cohort","Tutor",false],["corporate-adult","Corporate and Adult Education","Training period","Cohort","Facilitator",false],["security-public","Security and Public Service Education","Training period","Cohort","Instructor",false],
].map(([id,name,period,group,educator,pickup])=>({id,name,period,group,educator,pickup}));
export const modules=[
["institution","Institution Management","Profile, category, campus and academic terminology.","school"],
["admissions","Admissions & Student Management","Review applications and enrol accepted learners.","people"],
["academics","Academic Management","Set learning groups and educator assignments.","file"],
["examinations","Examination & Results Management","Enter marks manually, review and publish sample results.","file"],
["attendance","Manual Attendance Management","Mark learners present, late or absent and submit the register.","clock"],
["finance","Finance & Accounting","Review balances and record a sample payment.","file"],
["payroll","Staff & Teacher Payroll","Review draft payroll and approve a sample run; no payouts.","people"],
["portals","Parent, Student & Teacher Portals","Preview the information each role can see.","people"],
["pickup","Secure Child Pickup","Review a one-time code and manually confirm the authorised adult.","check"],
["transport","Transport Management","View a route roster and mark the vehicle ready.","grid"],
["insights","AI Assistant & Business Intelligence","Ask about sample attendance, admissions or balances.","grid"],
["reports","Reports & Analytics","Review summary figures and export a sample report.","file"],
].map(([id,title,desc,icon])=>({id,title,desc,icon}));
