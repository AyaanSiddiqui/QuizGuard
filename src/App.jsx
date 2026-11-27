import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowRight, Bell, BookOpen, Check, CheckCircle2,
  ChevronDown, CircleHelp, Clock3, Copy, FileQuestion, GraduationCap,
  LayoutDashboard, LogOut, Menu, Monitor, Plus, Search, Settings, Shield,
  ShieldAlert, ShieldCheck, Sparkles, Users, X, Eye, EyeOff, LockKeyhole,
  Mail, BarChart3, ClipboardList, MoreHorizontal, Play, Send, RotateCcw
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { demoQuizzes } from "./data/demo";

const initialResults = [
  { name: "Aarav Sharma", id: "STU-1042", score: "18/20", integrity: "No flags", flags: 0 },
  { name: "Diya Patel", id: "STU-1043", score: "16/20", integrity: "Review events", flags: 2 },
  { name: "Kabir Singh", id: "STU-1044", score: "14/20", integrity: "No flags", flags: 0 }
];

function App() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState("student");
  const [page, setPage] = useState("dashboard");
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizList, setQuizList] = useState(() => {
    try { return JSON.parse(localStorage.getItem("qg-quizzes")) || demoQuizzes; }
    catch { return demoQuizzes; }
  });
  const [attempts, setAttempts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("qg-attempts")) || []; }
    catch { return []; }
  });
  const [events, setEvents] = useState([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) setRole(data.session.user.user_metadata?.role || "student");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) setRole(nextSession.user.user_metadata?.role || "student");
      else setPage("dashboard");
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { localStorage.setItem("qg-quizzes", JSON.stringify(quizList)); }, [quizList]);
  useEffect(() => { localStorage.setItem("qg-attempts", JSON.stringify(attempts)); }, [attempts]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const displayName = session?.user?.user_metadata?.full_name || session?.user?.email?.split("@")[0] || (role === "teacher" ? "Ananya Rao" : "Aarav Sharma");
  const email = session?.user?.email || (role === "teacher" ? "ananya@college.edu" : "aarav@college.edu");

  async function handleAuth({ email: inputEmail, password, name, selectedRole }) {
    setAuthError(""); setAuthLoading(true);
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      setAuthError("Supabase is not configured yet. Add your project URL and anon key to the .env file, or use Demo mode below.");
      return;
    }
    try {
      if (authMode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: inputEmail, password,
          options: { data: { full_name: name, role: selectedRole } }
        });
        if (error) throw error;
        setToast("Account created. Check your email if confirmation is enabled.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: inputEmail, password });
        if (error) throw error;
      }
    } catch (e) { setAuthError(e.message || "Authentication failed."); }
    finally { setAuthLoading(false); }
  }

  async function logout() {
    if (supabase && session) await supabase.auth.signOut();
    setSession(null); setPage("dashboard"); setActiveQuiz(null);
  }

  function enterDemo(which) {
    setRole(which); setSession({ user: { email: which === "teacher" ? "teacher@quizguard.demo" : "student@quizguard.demo", user_metadata: { full_name: which === "teacher" ? "Ananya Rao" : "Aarav Sharma", role: which } } });
    setPage("dashboard"); setToast(`Demo ${which} view opened`);
  }

  function saveQuiz(quiz) {
    setQuizList(old => [quiz, ...old]);
    setPage("quizzes"); setToast("Quiz published successfully");
  }

  function recordEvent(type) {
    const event = { id: crypto.randomUUID(), type, at: new Date().toLocaleTimeString(), quiz: activeQuiz?.title || "Assessment" };
    setEvents(old => [event, ...old]);
  }

  function finishAttempt(quiz, score) {
    setAttempts(old => [{ id: crypto.randomUUID(), quizId: quiz.id, title: quiz.title, subject: quiz.subject, score, total: quiz.marks, date: new Date().toLocaleDateString() }, ...old]);
    setActiveQuiz(null); setPage("results"); setToast("Your answers have been submitted");
  }

  if (activeQuiz) return <ExamScreen quiz={activeQuiz} onExit={() => setActiveQuiz(null)} onEvent={recordEvent} onSubmit={finishAttempt} userName={displayName} />;

  if (!session) return <AuthScreen mode={authMode} setMode={setAuthMode} onAuth={handleAuth} loading={authLoading} error={authError} onDemo={enterDemo} configured={isSupabaseConfigured} />;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><ShieldCheck size={21}/></div><span>quiz<span className="brand-light">guard</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          <NavItem icon={<LayoutDashboard size={18}/>} label="Overview" active={page === "dashboard"} onClick={() => {setPage("dashboard");setMenuOpen(false)}}/>
          <NavItem icon={<FileQuestion size={18}/>} label={role === "teacher" ? "Quiz management" : "My quizzes"} active={page === "quizzes"} onClick={() => {setPage("quizzes");setMenuOpen(false)}}/>
          {role === "student" && <NavItem icon={<BarChart3 size={18}/>} label="My results" active={page === "results"} onClick={() => {setPage("results");setMenuOpen(false)}}/>}
          {role === "teacher" && <NavItem icon={<Activity size={18}/>} label="Integrity monitor" active={page === "integrity"} onClick={() => {setPage("integrity");setMenuOpen(false)}}/>}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Check the quick guide to get started with QuizGuard.</p><button className="text-button" onClick={() => setToast("Quick guide: create a quiz, publish it, then share it with students.")}>View quick guide <ArrowRight size={13}/></button></div>
          <div className="profile-row"><div className="avatar">{displayName.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div className="profile-copy"><b>{displayName}</b><span>{role === "teacher" ? "Teacher account" : "Student account"}</span></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={20}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <b>{pageLabel(page, role)}</b></div>
          <div className="top-actions"><span className="secure-chip"><span className="live-dot"/> Secure workspace</span><button className="icon-button notification" onClick={() => setToast("You're all caught up")}><Bell size={18}/></button><div className="top-avatar">{displayName.split(" ").map(x=>x[0]).slice(0,2).join("")}</div></div>
        </header>

        <div className="content">
          {page === "dashboard" && <Dashboard role={role} name={displayName} quizzes={quizList} attempts={attempts} events={events} onNavigate={setPage} onStart={q => {setActiveQuiz(q);setPage("exam")}} onCreate={() => setPage("create")}/>}
          {page === "quizzes" && <QuizList role={role} quizzes={quizList} onStart={q => setActiveQuiz(q)} onCreate={() => setPage("create")}/>}
          {page === "create" && <CreateQuiz onCancel={() => setPage("quizzes")} onSave={saveQuiz}/>}
          {page === "results" && <Results role={role} attempts={attempts} quizzes={quizList}/>}
          {page === "integrity" && <Integrity events={events} results={initialResults}/>}
        </div>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function pageLabel(page, role) {
  return ({ dashboard:"Overview", quizzes:role === "teacher" ? "Quiz management" : "My quizzes", create:"Create quiz", results:"My results", integrity:"Integrity monitor" })[page] || "Overview";
}

function NavItem({icon,label,active,onClick}) {
  return <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>{icon}<span>{label}</span>{active && <span className="nav-indicator"/>}</button>;
}

function Dashboard({role,name,quizzes,attempts,events,onNavigate,onStart,onCreate}) {
  const isTeacher = role === "teacher";
  const upcoming = quizzes.filter(q => q.status !== "Completed");
  return <>
    <div className="welcome-row"><div><div className="eyebrow">{isTeacher ? "TEACHER WORKSPACE" : "STUDENT WORKSPACE"}</div><h1>Good {new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}, {name.split(" ")[0]} <span className="wave">✦</span></h1><p>{isTeacher ? "Here's what's happening with your assessments today." : "Ready to learn something new? Here's your assessment overview."}</p></div>{isTeacher ? <button className="primary-button" onClick={onCreate}><Plus size={17}/> Create new quiz</button> : <div className="date-pill"><Clock3 size={15}/> {new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</div>}</div>
    <div className="stats-grid">
      <StatCard icon={<FileQuestion/>} label={isTeacher?"Total quizzes":"Available quizzes"} value={isTeacher?quizzes.length:upcoming.length} change={isTeacher?"Across your subjects":"Ready to attempt"} tone="blue"/>
      <StatCard icon={<Users/>} label={isTeacher?"Student attempts":"Completed attempts"} value={isTeacher?initialResults.length:attempts.length} change={isTeacher?"Across all quizzes":"Your activity"} tone="purple"/>
      <StatCard icon={<ShieldCheck/>} label="Integrity status" value={isTeacher?"Active":"Protected"} change="Browser monitoring enabled" tone="green"/>
      <StatCard icon={<BarChart3/>} label={isTeacher?"Average score":"Average score"} value={isTeacher?"80%":attempts.length ? `${Math.round(attempts.reduce((a,b)=>a+b.score/b.total*100,0)/attempts.length)}%`:"—"} change="Based on available results" tone="orange"/>
    </div>
    <div className="section-heading"><div><h2>{isTeacher?"Recent assessments":"Your assessments"}</h2><p>{isTeacher?"Manage your quizzes and track participation.":"Pick up where you left off or prepare for an upcoming quiz."}</p></div><button className="link-button" onClick={() => onNavigate("quizzes")}>View all <ArrowRight size={15}/></button></div>
    <div className="quiz-grid">
      {quizzes.slice(0,2).map((q,i)=><QuizCard key={q.id} quiz={q} role={role} onAction={() => isTeacher ? onNavigate("quizzes") : q.status === "Available" ? onStart(q) : onNavigate("quizzes")} compact={false}/>)}
      <div className="tip-card"><div className="tip-spark"><Sparkles size={19}/></div><span className="eyebrow">QUICK TIP</span><h3>{isTeacher?"Make assessments fairer.":"Stay focused during your quiz."}</h3><p>{isTeacher?"Shuffle questions and answer options to create a different experience for each student.":"Keep your exam tab active. QuizGuard records focus changes so teachers can review unusual activity."}</p><button className="text-button" onClick={() => onNavigate(isTeacher?"integrity":"quizzes")}>{isTeacher?"Explore integrity tools":"View your quizzes"} <ArrowRight size={14}/></button></div>
    </div>
    {isTeacher && <div className="section-heading lower"><div><h2>Recent student activity</h2><p>A quick look at the latest assessment activity.</p></div><button className="link-button" onClick={() => onNavigate("integrity")}>View activity <ArrowRight size={15}/></button></div>}
    {isTeacher && <div className="table-card"><ActivityTable results={initialResults.slice(0,3)}/></div>}
  </>;
}

function StatCard({icon,label,value,change,tone}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-change">{change}</div></div>;
}

function QuizCard({quiz,role,onAction}) {
  return <div className="quiz-card"><div className="quiz-card-top"><div className="subject-icon"><BookOpen size={19}/></div><span className={`status status-${quiz.status.toLowerCase()}`}>{quiz.status}</span></div><div className="quiz-subject">{quiz.subject}</div><h3>{quiz.title}</h3><p className="quiz-desc">{quiz.description}</p><div className="quiz-meta"><span><Clock3 size={14}/>{quiz.duration} min</span><span><FileQuestion size={14}/>{quiz.questions} questions</span><span><ClipboardList size={14}/>{quiz.marks} marks</span></div><div className="quiz-card-bottom"><div className="faculty-mini"><div className="mini-avatar">{quiz.faculty?.split(" ").slice(-1)[0]?.[0] || "F"}</div><span>{quiz.faculty || "Faculty"}</span></div><button className="small-action" onClick={onAction}>{role==="teacher"?"Manage":quiz.status==="Available"?"Start quiz":"View details"} <ArrowRight size={14}/></button></div></div>;
}

function QuizList({role,quizzes,onStart,onCreate}) {
  const [search,setSearch] = useState("");
  const filtered = quizzes.filter(q => `${q.title} ${q.subject}`.toLowerCase().includes(search.toLowerCase()));
  return <><div className="page-heading"><div><div className="eyebrow">{role==="teacher"?"ASSESSMENT MANAGEMENT":"ASSESSMENT LIBRARY"}</div><h1>{role==="teacher"?"Quiz management":"My quizzes"}</h1><p>{role==="teacher"?"Create, organize and monitor your assessments.":"Browse assessments shared by your teachers."}</p></div>{role==="teacher"&&<button className="primary-button" onClick={onCreate}><Plus size={17}/> Create quiz</button>}</div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search quizzes or subjects..."/></div><span className="muted-count">{filtered.length} assessments</span></div><div className="quiz-list-grid">{filtered.map(q=><QuizCard key={q.id} quiz={q} role={role} onAction={() => role==="teacher" ? alert("Quiz editor is available through Create quiz in this prototype.") : onStart(q)}/>)}</div></>;
}

function CreateQuiz({onCancel,onSave}) {
  const [title,setTitle] = useState("");
  const [subject,setSubject] = useState("Database Management Systems");
  const [duration,setDuration] = useState(20);
  const [questions,setQuestions] = useState([{text:"",options:["","","",""],answer:0,type:"mcq"}]);
  const [shuffle,setShuffle] = useState(true);
  const [secure,setSecure] = useState(true);
  const [saving,setSaving] = useState(false);
  function updateQuestion(index,patch) { setQuestions(old=>old.map((q,i)=>i===index?{...q,...patch}:q)); }
  function addQuestion() { setQuestions(old=>[...old,{text:"",options:["","","",""],answer:0,type:"mcq"}]); }
  function publish() {
    if(!title.trim() || !questions.some(q=>q.text.trim())) return alert("Add a quiz title and at least one question.");
    setSaving(true);
    const quiz = { id:`qz-${Date.now()}`,title,subject,faculty:"You",date:"Available now",duration:Number(duration),questions:questions.length,marks:questions.length*2,status:"Available",description:"A newly created assessment.",items:questions.filter(q=>q.text.trim()).map((q,i)=>({...q,id:String(i+1)})) };
    onSave(quiz);
  }
  return <><div className="page-heading"><div><button className="back-link" onClick={onCancel}><ArrowLeft size={15}/> Back to quizzes</button><div className="eyebrow">ASSESSMENT BUILDER</div><h1>Create a new quiz</h1><p>Set up your assessment and add questions for students.</p></div></div><div className="builder-layout"><div className="builder-main"><section className="panel"><div className="panel-title"><div><h2>Basic information</h2><p>Give your assessment a clear title and subject.</p></div><span className="step-number">01</span></div><label className="field-label">Quiz title</label><input className="form-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. DBMS — Internal Assessment 01"/><label className="field-label">Subject</label><select className="form-input" value={subject} onChange={e=>setSubject(e.target.value)}><option>Database Management Systems</option><option>Operating Systems</option><option>Computer Networks</option><option>Software Engineering</option></select><label className="field-label">Duration (minutes)</label><input className="form-input short-input" type="number" min="1" value={duration} onChange={e=>setDuration(e.target.value)}/></section><section className="panel"><div className="panel-title"><div><h2>Questions</h2><p>Add questions and set the correct answer for automatic evaluation.</p></div><span className="step-number">02</span></div>{questions.map((q,i)=><div className="question-editor" key={i}><div className="question-editor-head"><b>Question {i+1}</b><select value={q.type} onChange={e=>updateQuestion(i,{type:e.target.value})}><option value="mcq">Multiple choice</option><option value="tf">True / False</option><option value="descriptive">Descriptive</option></select></div><textarea className="form-input question-textarea" value={q.text} onChange={e=>updateQuestion(i,{text:e.target.value})} placeholder="Write your question here..."/>{q.type!=="descriptive"&&<div className="option-editor">{(q.type==="tf"?["True","False"]:q.options).map((opt,j)=><div className="option-row" key={j}><input type="radio" checked={q.answer===j} onChange={()=>updateQuestion(i,{answer:j})} name={`answer-${i}`}/><input className="form-input" value={opt} disabled={q.type==="tf"} onChange={e=>updateQuestion(i,{options:q.options.map((o,k)=>k===j?e.target.value:o)})} placeholder={`Option ${j+1}`}/></div>)}</div>}<div className="question-editor-foot"><span className="muted-small">2 marks · Select the correct answer</span><button className="text-button danger-text" onClick={()=>setQuestions(old=>old.filter((_,k)=>k!==i))}><X size={14}/> Remove</button></div></div>)}<button className="outline-button" onClick={addQuestion}><Plus size={16}/> Add another question</button></section></div><div className="builder-side"><section className="panel"><div className="panel-title"><div><h2>Exam settings</h2><p>Configure the student experience.</p></div></div><Toggle label="Shuffle questions" description="Give each student a different question order." value={shuffle} onChange={setShuffle}/><Toggle label="Enhanced anti-cheat" description="Monitor fullscreen and tab focus changes." value={secure} onChange={setSecure}/><div className="info-note"><ShieldCheck size={17}/><span>Anti-cheat tools deter and record suspicious activity. They cannot prevent external-device photography or all screen capture methods.</span></div></section><section className="publish-card"><div className="publish-icon"><Sparkles size={19}/></div><h3>Ready to publish?</h3><p>Your quiz will appear in the student assessment list once published.</p><button className="primary-button full-button" disabled={saving} onClick={publish}>{saving?"Publishing...":"Publish quiz"} <ArrowRight size={16}/></button><button className="cancel-button" onClick={onCancel}>Cancel</button></section></div></div></>;
}

function Toggle({label,description,value,onChange}) {
  return <div className="toggle-row"><div><b>{label}</b><p>{description}</p></div><button className={`switch ${value?"on":""}`} onClick={()=>onChange(!value)} aria-pressed={value}><span/></button></div>;
}

function ExamScreen({quiz,onExit,onEvent,onSubmit,userName}) {
  const questions = quiz.items?.length ? quiz.items : demoQuizzes[0].items;
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState({});
  const [remaining,setRemaining] = useState(quiz.duration*60);
  const [submitted,setSubmitted] = useState(false);
  const [warning,setWarning] = useState("");
  const [fullscreen,setFullscreen] = useState(Boolean(document.fullscreenElement));
  const current = questions[index];

  useEffect(()=>{
    const tick=setInterval(()=>setRemaining(v=>{if(v<=1){clearInterval(tick);submit();return 0;}return v-1;}),1000);
    return ()=>clearInterval(tick);
  },[]);
  useEffect(()=>{
    const fs=()=>{setFullscreen(Boolean(document.fullscreenElement));if(!document.fullscreenElement){onEvent("Fullscreen exited");setWarning("You exited fullscreen. This event has been recorded.");}};
    const visibility=()=>{if(document.hidden){onEvent("Tab became hidden");setWarning("Your exam tab is no longer active. This event has been recorded.");}};
    const copy=e=>{e.preventDefault();setWarning("Copying is disabled during this assessment.");};
    const context=e=>{e.preventDefault();setWarning("Right-click is disabled during this assessment.");};
    document.addEventListener("fullscreenchange",fs);
    document.addEventListener("visibilitychange",visibility);
    document.addEventListener("copy",copy);
    document.addEventListener("contextmenu",context);
    return ()=>{document.removeEventListener("fullscreenchange",fs);document.removeEventListener("visibilitychange",visibility);document.removeEventListener("copy",copy);document.removeEventListener("contextmenu",context);};
  },[]);
  async function requestFull() { try { await document.documentElement.requestFullscreen(); setFullscreen(true); } catch { setWarning("Fullscreen could not be enabled in this browser."); } }
  function setAnswer(value) { setAnswers(old=>({...old,[current.id]:value})); }
  function submit() {
    if(submitted)return;
    setSubmitted(true);
    const correct=questions.filter(q=>q.type!=="descriptive" && answers[q.id]===q.answer).length;
    onSubmit(quiz,correct*2);
  }
  const mm=String(Math.floor(remaining/60)).padStart(2,"0"), ss=String(remaining%60).padStart(2,"0");
  return <div className="exam-shell"><header className="exam-top"><div className="brand"><div className="brand-mark"><ShieldCheck size={20}/></div><span>quiz<span className="brand-light">guard</span></span></div><div className="exam-title"><b>{quiz.title}</b><span>{quiz.subject}</span></div><div className="exam-top-right"><span className="secure-chip"><span className="live-dot"/> Monitoring active</span><div className={`timer ${remaining<120?"timer-danger":""}`}><Clock3 size={17}/><span>{mm}:{ss}</span></div></div></header><div className="exam-body"><aside className="exam-sidebar"><div className="exam-side-label">YOUR PROGRESS</div><div className="progress-number">{Object.keys(answers).length}<span> / {questions.length} answered</span></div><div className="progress-track"><div style={{width:`${Object.keys(answers).length/questions.length*100}%`}}/></div><div className="question-palette">{questions.map((q,i)=><button key={q.id} className={`${index===i?"current":""} ${answers[q.id]!==undefined?"answered":""}`} onClick={()=>setIndex(i)}>{i+1}</button>)}</div><div className="exam-security-note"><ShieldCheck size={17}/><b>Integrity monitor active</b><span>Keep this tab open and remain in fullscreen for the duration of your assessment.</span></div><button className="exit-exam" onClick={onExit}>Exit assessment</button></aside><main className="exam-question-area"><div className="exam-question-header"><span>QUESTION {index+1} <span className="muted-inline">OF {questions.length}</span></span><span className="marks-pill">2 marks</span></div><div className="exam-question-card"><div className="question-type">{current.type==="mcq"?"MULTIPLE CHOICE":current.type==="tf"?"TRUE / FALSE":"DESCRIPTIVE"}</div><h2>{current.text}</h2>{current.type==="descriptive"?<textarea className="form-input answer-textarea" value={answers[current.id]||""} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer here..."/>:<div className="exam-options">{current.options.map((opt,i)=><button key={i} className={`exam-option ${answers[current.id]===i?"selected":""}`} onClick={()=>setAnswer(i)}><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{opt}</span>{answers[current.id]===i&&<Check size={17}/>}</button>)}</div>}</div><div className="exam-nav"><button className="outline-button" disabled={index===0} onClick={()=>setIndex(i=>i-1)}><ArrowLeft size={16}/> Previous</button><button className="primary-button" onClick={()=>index===questions.length-1?submit():setIndex(i=>i+1)}>{index===questions.length-1?"Submit assessment":"Save & continue"} <ArrowRight size={16}/></button></div>{warning&&<div className="warning-banner"><ShieldAlert size={17}/><span>{warning}</span><button onClick={()=>setWarning("")}><X size={15}/></button></div>}</main></div><div className="watermark">{userName} · {quiz.id} · QUIZGUARD</div><div className="exam-footer"><span><LockKeyhole size={13}/> Your progress is saved in this prototype session.</span><span>QuizGuard Secure Assessment</span></div>{!fullscreen&&<div className="fullscreen-prompt"><div className="fullscreen-modal"><div className="publish-icon"><Monitor size={22}/></div><h2>Enter fullscreen mode</h2><p>For the best assessment experience, enter fullscreen before continuing.</p><button className="primary-button full-button" onClick={requestFull}>Enter fullscreen <ArrowRight size={16}/></button><button className="cancel-button" onClick={()=>setFullscreen(true)}>Continue without fullscreen</button></div></div>}</div>;
}

function Results({role,attempts,quizzes}) {
  const rows=role==="teacher"?initialResults:attempts;
  return <><div className="page-heading"><div><div className="eyebrow">PERFORMANCE</div><h1>{role==="teacher"?"Assessment results":"My results"}</h1><p>{role==="teacher"?"Review student submissions and assessment performance.":"Review your completed assessments and scores."}</p></div></div>{role==="teacher"?<div className="table-card"><ActivityTable results={rows}/></div>:attempts.length?<div className="result-list">{attempts.map(a=><div className="result-card" key={a.id}><div className="subject-icon"><BookOpen size={18}/></div><div className="result-copy"><b>{a.title}</b><span>{a.subject} · {a.date}</span></div><div className="result-score">{a.score}/{a.total}<span>Score</span></div></div>)}</div>:<EmptyState title="No results yet" text="Completed quizzes will appear here after you submit an assessment."/>}</>;
}

function ActivityTable({results}) {
  return <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>SCORE</th><th>INTEGRITY ACTIVITY</th><th>STATUS</th></tr></thead><tbody>{results.map(r=><tr key={r.id}><td><div className="table-person"><div className="mini-avatar">{r.name.split(" ").map(x=>x[0]).join("")}</div><b>{r.name}</b></div></td><td>{r.id}</td><td><b>{r.score}</b></td><td>{r.flags} recorded events</td><td><span className={`table-status ${r.flags?"review":"clean"}`}>{r.integrity}</span></td></tr>)}</tbody></table></div>;
}

function Integrity({events,results}) {
  return <><div className="page-heading"><div><div className="eyebrow">EXAM SECURITY</div><h1>Integrity monitor</h1><p>Review browser events recorded during assessment attempts.</p></div><span className="secure-chip"><span className="live-dot"/> Monitoring ready</span></div><div className="stats-grid integrity-stats"><StatCard icon={<Activity/>} label="Events in this session" value={events.length} change="Local prototype events" tone="orange"/><StatCard icon={<ShieldCheck/>} label="Clean attempts" value={results.filter(r=>!r.flags).length} change="Demo report data" tone="green"/><StatCard icon={<ShieldAlert/>} label="Needs review" value={results.filter(r=>r.flags).length} change="Demo report data" tone="purple"/><StatCard icon={<Eye/>} label="Monitoring" value="Active" change="Browser signals only" tone="blue"/></div><section className="panel"><div className="panel-title"><div><h2>Recent security events</h2><p>Events detected in your current browser session.</p></div></div>{events.length?<div className="event-list">{events.map(e=><div className="event-row" key={e.id}><div className="event-icon"><ShieldAlert size={17}/></div><div className="event-copy"><b>{e.type}</b><span>{e.quiz}</span></div><time>{e.at}</time></div>)}</div>:<EmptyState title="No events recorded in this session" text="When a student switches tabs or exits fullscreen during an assessment, browser events will appear here."/>}</section><div className="info-note wide-note"><CircleHelp size={18}/><span>Browser events are signals, not proof of misconduct. Network interruptions, notifications and accessibility tools can cause focus changes. Review context before taking action.</span></div></>;
}

function EmptyState({title,text}) {
  return <div className="empty-state"><div className="empty-icon"><FileQuestion size={22}/></div><b>{title}</b><p>{text}</p></div>;
}

function AuthScreen({mode,setMode,onAuth,loading,error,onDemo,configured}) {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [name,setName]=useState(""); const [selectedRole,setSelectedRole]=useState("student"); const [showPassword,setShowPassword]=useState(false);
  return <div className="auth-shell"><div className="auth-left"><div className="auth-brand"><div className="brand-mark"><ShieldCheck size={22}/></div><span>quiz<span className="brand-light">guard</span></span></div><div className="auth-hero"><div className="eyebrow light-eyebrow">ASSESS WITH CONFIDENCE</div><h1>A smarter way to<br/><span>test what you know.</span></h1><p>One simple place for teachers to create assessments and students to demonstrate their learning — with integrity built in.</p><div className="auth-feature"><div><ShieldCheck size={18}/></div><span><b>Integrity-aware assessments</b><small>Browser activity monitoring and dynamic watermarks.</small></span></div><div className="auth-feature"><div><ZapIcon/></div><span><b>Simple by design</b><small>Everything you need, without the complexity.</small></span></div></div><div className="auth-left-footer">© 2026 QuizGuard · College project prototype</div><div className="auth-decoration decor-one"/><div className="auth-decoration decor-two"/></div><div className="auth-right"><div className="auth-form-wrap"><div className="mobile-auth-brand"><div className="brand-mark"><ShieldCheck size={20}/></div><span>quiz<span className="brand-light">guard</span></span></div><div className="auth-heading"><div className="eyebrow">WELCOME TO QUIZGUARD</div><h2>{mode==="login"?"Welcome back":"Create your account"}</h2><p>{mode==="login"?"Enter your details to access your workspace.":"Get started with your QuizGuard account."}</p></div><form onSubmit={e=>{e.preventDefault();onAuth({email,password,name,selectedRole});}} className="auth-form">{mode==="signup"&&<><label className="field-label">Full name</label><div className="input-with-icon"><Users size={17}/><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></div><label className="field-label">I am a</label><select className="form-input" value={selectedRole} onChange={e=>setSelectedRole(e.target.value)}><option value="student">Student</option><option value="teacher">Teacher</option></select></>}<label className="field-label">Email address</label><div className="input-with-icon"><Mail size={17}/><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@college.edu"/></div><label className="field-label">Password</label><div className="input-with-icon"><LockKeyhole size={17}/><input required minLength={6} type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div>{error&&<div className="auth-error">{error}</div>}<button className="primary-button full-button auth-submit" disabled={loading}>{loading?"Please wait...":mode==="login"?"Sign in":"Create account"} <ArrowRight size={16}/></button></form><div className="auth-switch">{mode==="login"?"New to QuizGuard?":"Already have an account?"} <button onClick={()=>setMode(mode==="login"?"signup":"login")}>{mode==="login"?"Create an account":"Sign in"}</button></div><div className="auth-divider"><span>OR TRY THE PROTOTYPE</span></div><div className="demo-buttons"><button onClick={()=>onDemo("teacher")}><Users size={16}/> Demo teacher</button><button onClick={()=>onDemo("student")}><GraduationCap size={16}/> Demo student</button></div><div className={`supabase-note ${configured?"configured":""}`}><Shield size={14}/>{configured?"Supabase authentication is configured.":"Connect Supabase to enable real account login."}</div></div><div className="auth-right-footer">By continuing, you agree to use QuizGuard responsibly.</div></div></div>;
}
function ZapIcon(){return <Sparkles size={18}/>}

export default App;
