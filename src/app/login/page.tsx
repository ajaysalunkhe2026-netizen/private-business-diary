"use client";
import {useState} from "react";
import {supabase} from "@/lib/supabase";
import {LockKeyhole,LogIn,UserPlus} from "lucide-react";
export default function Login(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[mode,setMode]=useState<"in"|"up">("in"),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();if(!supabase){setMessage("Supabase configuration is missing. Please contact the developer.");return;}setBusy(true);setMessage("");
  const result=mode==="in"?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${window.location.origin}/`}});
  setBusy(false);if(result.error){setMessage(result.error.message);return;}
  if(mode==="up"&&!result.data.session){setMessage("Account created. Check your email to confirm, then sign in.");return;}
  window.location.href="/";
 }
 return <main className="main" style={{minHeight:"100vh",display:"grid",placeItems:"center"}}><section className="card" style={{width:"100%",maxWidth:440,padding:28}}>
  <div className="eyebrow">Private workspace</div><h1 className="serif" style={{fontSize:32,margin:"10px 0"}}>Ledger<span className="gold">.</span>Private</h1><p className="muted" style={{fontSize:13,lineHeight:1.6}}>Sign in to access your private business diary. Your records are protected by Supabase authentication and owner-only database policies.</p>
  <form onSubmit={submit} style={{display:"grid",gap:13,marginTop:22}}>
   <label style={{fontSize:12,fontWeight:600}}>Email<input className="search" style={{marginTop:6}} type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>
   <label style={{fontSize:12,fontWeight:600}}>Password<input className="search" style={{marginTop:6}} type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==="in"?"current-password":"new-password"}/></label>
   <button className="btn" disabled={busy} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:4}}>{mode==="in"?<LogIn size={16}/>:<UserPlus size={16}/>} {busy?"Please wait…":mode==="in"?"Sign in":"Create account"}</button>
  </form>
  {message&&<p role="status" style={{fontSize:12,marginTop:14,color:"#9a3f26"}}>{message}</p>}
  <button onClick={()=>{setMode(mode==="in"?"up":"in");setMessage("");}} style={{marginTop:16,border:0,background:"transparent",color:"#a64a2b",fontSize:12,fontWeight:600,cursor:"pointer"}}>{mode==="in"?"First time? Create your account":"Already registered? Sign in"}</button>
  <div className="muted" style={{fontSize:11,marginTop:20,display:"flex",alignItems:"center",gap:7}}><LockKeyhole size={13}/> Secure sign-in · Owner-scoped records</div>
 </section></main>
}
