const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "✕" : "☰";
  });
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));
}

let currentLanguage = "en";
const languageSwitch = document.getElementById("languageSwitch");
function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-en][data-hi]").forEach(el => {
    const value = el.dataset[language];
    if (value !== undefined) el.innerHTML = value;
  });
  if (languageSwitch) languageSwitch.textContent = language === "en" ? "हिन्दी" : "English";
}
if (languageSwitch) languageSwitch.addEventListener("click", () => setLanguage(currentLanguage === "en" ? "hi" : "en"));
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Use the published parent/guardian enquiry form rather than collecting student data on this static site.
const enquiryForm = document.getElementById("enquiryForm");
if (enquiryForm) {
  enquiryForm.innerHTML = `
    <div class="eyebrow dark-eyebrow" style="margin-bottom:12px" data-en="PARENT / GUARDIAN ENQUIRY" data-hi="अभिभावक पूछताछ">PARENT / GUARDIAN ENQUIRY</div>
    <p style="font-size:13px;color:#718096;line-height:1.8;margin:0 0 22px" data-en="Open our secure enquiry form. A parent or guardian should submit the details for students under 18." data-hi="हमारा पूछताछ फॉर्म खोलें। 18 वर्ष से कम आयु के विद्यार्थियों के लिए जानकारी अभिभावक द्वारा भरी जानी चाहिए।">Open our secure enquiry form. A parent or guardian should submit the details for students under 18.</p>
    <a class="button button-primary form-submit" style="display:inline-flex;width:100%;margin-bottom:12px" href="https://docs.google.com/forms/d/e/1FAIpQLScpXTuVQit5LZh-FfWbNPHm5ANdQylCiARcbaVIjhSMP_MNyQ/viewform" target="_blank" rel="noopener noreferrer" data-en="Open Student Enquiry Form ↗" data-hi="विद्यार्थी पूछताछ फॉर्म खोलें ↗">Open Student Enquiry Form ↗</a>
    <a class="button" style="display:inline-flex;width:100%;background:#16834a;color:white" href="https://wa.me/919142047849?text=Hello%20GYANVERGE%2C%20I%20would%20like%20to%20know%20about%20your%20classes." target="_blank" rel="noopener noreferrer" data-en="Contact us on WhatsApp ↗" data-hi="WhatsApp पर संपर्क करें ↗">Contact us on WhatsApp ↗</a>
    <a class="button" style="display:inline-flex;width:100%;margin-top:12px;background:#12394c;color:#e9fbff;border:1px solid #35c9df" href="mailto:gyanvergeofficial@gmail.com?subject=GYANVERGE%20Course%20Enquiry" data-en="Email GYANVERGE ↗" data-hi="GYANVERGE को ईमेल करें ↗">Email GYANVERGE ↗</a>
    <p class="form-foot" style="margin-top:16px" data-en="Please share only necessary details. Do not send a student's home address or sensitive information." data-hi="केवल जरूरी जानकारी साझा करें। विद्यार्थी का घर का पता या संवेदनशील जानकारी न भेजें।">Please share only necessary details. Do not send a student's home address or sensitive information.</p>
  `;
}
setLanguage("en");

// Phase 7 — class selector for the starter notes library.
const notesClass=document.getElementById("notesClass"),notesSubjects=document.getElementById("notesSubjects");
if(notesClass&&notesSubjects){
 const subjectSets={"5":["Mathematics","English","Environmental Studies"],"6":["Mathematics","Science","English"],"7":["Mathematics","Science","English"],"8":["Science","Mathematics","English"],"9":["Science","Mathematics","English"],"10":["Science","Mathematics","English"],"11":["Physics","Chemistry","Mathematics","Biology"],"12":["Physics","Chemistry","Mathematics","Biology"]};
 function renderNotesSubjects(){const grade=notesClass.value;notesSubjects.innerHTML=(subjectSets[grade]||[]).map(subject=>{const hasSample=grade==="8"&&subject==="Science";return `<article class="notes-subject-card"><h3>${subject}</h3><p>${hasSample?"Sample lesson available":"More notes are being prepared."}</p>${hasSample?'<a href="#sample-science-notes" class="notes-action">Open sample notes →</a>':'<span class="notes-coming">Coming soon</span>'}</article>`}).join("");document.getElementById("sample-science-notes").hidden=grade!=="8"}
 notesClass.addEventListener("change",renderNotesSubjects);renderNotesSubjects();
}

// Phase 8 — local practice quiz. Answers are checked in the browser; no data is collected.
const gvQuiz=document.getElementById("gvQuiz");
if(gvQuiz){
 gvQuiz.addEventListener("submit",function(event){
  event.preventDefault();
  const correct={q1:"a",q2:"b",q3:"c",q4:"a",q5:"b"};
  let score=0,answered=0;
  Object.keys(correct).forEach(key=>{const chosen=gvQuiz.querySelector('input[name="'+key+'"]:checked');if(chosen){answered++;if(chosen.value===correct[key])score++;}});
  const result=document.getElementById("quizResult");
  if(answered<5){result.textContent="Please answer all 5 questions before submitting. ("+answered+"/5 answered)";return;}
  result.textContent="Your score: "+score+"/5. "+(score===5?"Excellent work!":score>=3?"Good effort — review the notes and try again.":"Keep practising — read the sample notes and retry.");
 });
}

// Phase 11 — printable weekly planner (no data is uploaded or stored).
const printPlannerButton=document.getElementById("printPlanner");
if(printPlannerButton){printPlannerButton.addEventListener("click",function(){window.print();});}

// Phase 13 — searchable course catalogue.
(function(){
 const grade=document.getElementById("gradeFilter"), search=document.getElementById("courseSearch");
 const cards=[...document.querySelectorAll("#courseCatalog .catalog-card")], empty=document.getElementById("catalogEmpty");
 function filterCourses(){
  if(!grade||!search)return;
  const g=grade.value, q=search.value.trim().toLowerCase(); let shown=0;
  cards.forEach(card=>{
   const grades=(card.dataset.grade||"").split(" ");
   const matchGrade=g==="all"||grades.includes(g);
   const matchText=(card.dataset.subject+" "+card.textContent).toLowerCase().includes(q);
   const visible=matchGrade&&matchText; card.hidden=!visible; if(visible)shown++;
  });
  if(empty)empty.hidden=shown!==0;
 }
 if(grade&&search){grade.addEventListener("change",filterCourses);search.addEventListener("input",filterCourses);filterCourses();}
})();

// Phase 13 — quiz centre: browser-only scoring, no answers or personal data are transmitted.
(function(){
 const form=document.getElementById("quizCentreForm"), holder=document.getElementById("quizCentreQuestions");
 if(!form||!holder)return;
 const quizzes={
  science:{title:"Class 8 Science",questions:[
   ["Which microorganism is commonly used in bread making?",["Yeast","Moss","Earthworm"],0],
   ["Which process supplies water to crops?",["Harvesting","Irrigation","Storage"],1],
   ["What is the process of cutting mature crops?",["Sowing","Weeding","Harvesting"],2],
   ["Which of these is a nitrogen-fixing bacterium?",["Rhizobium","Lactobacillus","Plasmodium"],0],
   ["Pressure is force acting per unit of what?",["Volume","Area","Mass"],1]
  ]},
  maths:{title:"Class 8 Mathematics",questions:[
   ["Which fraction is equivalent to 1/2?",["2/3","3/6","4/6"],1],
   ["What is 1/2 + 1/3?",["5/6","2/5","1/6"],0],
   ["Solve: 3x + 5 = 20.",["x = 3","x = 5","x = 7"],1],
   ["The additive identity for rational numbers is:",["0","1","-1"],0],
   ["What is (-2/3) × (3/4)?",["1/2","-1/2","-2/7"],1]
  ]},
  study:{title:"Study Skills",questions:[
   ["What is active recall?",["Re-reading only","Trying to remember without looking","Copying a page"],1],
   ["What is a useful way to revise over time?",["Spaced review","Only last-minute study","Skipping practice"],0],
   ["When stuck on a topic, what should you do?",["Hide the doubt","Ask a teacher for help","Stop learning"],1],
   ["Why check mistakes after practice?",["To understand what to improve","To avoid all questions","To compare with others"],0],
   ["A balanced study routine should include:",["No breaks","Rest and recreation","Studying all night"],1]
  ]}
 };
 let current="science";
 function render(){
  const quiz=quizzes[current];
  holder.innerHTML=quiz.questions.map((q,i)=>`<fieldset class="quiz-centre-question"><legend>${i+1}. ${q[0]}</legend>${q[1].map((option,j)=>`<label><input type="radio" name="qc${i}" value="${j}"> ${option}</label>`).join("")}</fieldset>`).join("");
  document.getElementById("quizCentreResult").textContent="";
  document.querySelectorAll(".quiz-tab").forEach(b=>b.classList.toggle("active",b.dataset.quiz===current));
 }
 document.querySelectorAll(".quiz-tab").forEach(b=>b.addEventListener("click",()=>{current=b.dataset.quiz;render();}));
 form.addEventListener("submit",e=>{
  e.preventDefault(); const questions=quizzes[current].questions; let score=0,answered=0;
  questions.forEach((q,i)=>{const selected=form.querySelector(`input[name="qc${i}"]:checked`);if(selected){answered++;if(Number(selected.value)===q[2])score++;}});
  const result=document.getElementById("quizCentreResult");
  if(answered<questions.length){result.textContent=`Please answer all ${questions.length} questions. (${answered}/${questions.length} answered)`;return;}
  result.textContent=`${quizzes[current].title}: ${score}/${questions.length}. `+(score===questions.length?"Excellent work!":score>=3?"Good effort — review the notes and try again.":"Keep practising and retry when ready.");
 });
 const reset=document.getElementById("quizCentreReset");
 if(reset)reset.addEventListener("click",()=>{form.reset();document.getElementById("quizCentreResult").textContent="";});
 render();
})();
