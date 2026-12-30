"use client";
import {useEffect,useState} from "react";
import {usePathname,useRouter} from "next/navigation";
import {supabase} from "@/lib/supabase";
export default function SessionGate({children}:{children:React.ReactNode}){
 const path=usePathname(),router=useRouter(); const [ready,setReady]=useState(false); const [signed,setSigned]=useState(false);
 useEffect(()=>{if(path==="/login"){setReady(true);return;} if(!supabase){setReady(true);return;}
  supabase.auth.getSession().then(({data})=>{setSigned(!!data.session);setReady(true);if(!data.session)router.replace("/login");});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{setSigned(!!session);if(!session&&path!=="/login")router.replace("/login");});
  return ()=>subscription.unsubscribe();
 },[path,router]);
 if(path==="/login")return <>{children}</>;
 if(!ready)return <main className="main"><div className="card">Loading your private workspace…</div></main>;
 if(!signed)return <main className="main"><div className="card">Redirecting to secure sign in…</div></main>;
 return <>{children}</>;
}
