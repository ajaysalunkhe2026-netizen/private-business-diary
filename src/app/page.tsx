import { Building2,Users,Mail,NotebookPen,ShieldCheck,FileText,ArrowUpRight,LockKeyhole,Database,LayoutDashboard,Code2,FolderOpen,CalendarDays,Clock3,Plus } from "lucide-react";

const nav=[[ "Overview",LayoutDashboard,"/" ],[ "Companies",Building2,"/companies" ],[ "Workers",Users,"/workers" ],[ "Correspondence",Mail,"/correspondence" ],[ "Personal diary",NotebookPen,"/diary" ],[ "Documents",FolderOpen,"/documents" ],[ "Developer control",Code2,"/developer" ]] as const;

const metrics=[
  {label:"Companies",value:"0",sub:"Total company records",Icon:Building2,href:"/companies"},
  {label:"Workers",value:"0",sub:"Total worker records",Icon:Users,href:"/workers"},
  {label:"Correspondence",value:"0",sub:"Letters and communication",Icon:Mail,href:"/correspondence"},
  {label:"Documents",value:"0",sub:"Saved files and documents",Icon:FolderOpen,href:"/documents"},
  {label:"Diary notes",value:"0",sub:"Personal entries",Icon:NotebookPen,href:"/diary"}
];

function EmptyState({title,description,href,action}:{title:string,description:string,href:string,action:string}){
 return <div style={{padding:"22px 14px",textAlign:"center",border:"1px dashed #e4d9cb",borderRadius:12,background:"#fffdf9"}}>
  <div style={{fontWeight:600,color:"#55483d",fontSize:13}}>{title}</div>
  <p className="muted" style={{fontSize:12,lineHeight:1.6,margin:"7px auto 12px",maxWidth:340}}>{description}</p>
  <a href={href} className="gold" style={{fontSize:12,textDecoration:"none",fontWeight:600}}><Plus size={13} style={{display:"inline",verticalAlign:"middle"}}/> {action}</a>
 </div>
}

export default function Home(){
 return <div className="shell">
  <aside className="sidebar">
   <div className="brand serif" style={{padding:"4px 12px 28px"}}>Ledger<span className="gold">.</span>Private</div>
   <div className="eyebrow" style={{color:"#75869d",padding:"0 12px 10px"}}>Workspace</div>
   {nav.map(([label,Icon,href],i)=><a className={"nav "+(!i?"active":"")} href={href} key={label}><Icon size={17}/>{label}</a>)}
   <div style={{marginTop:35,padding:"15px 12px",borderTop:"1px solid #2a394d",fontSize:12,color:"#8595aa"}}><ShieldCheck size={16} style={{display:"inline",marginRight:7,verticalAlign:"middle"}}/>Private workspace<br/><span style={{marginLeft:24}}>Single-owner design</span></div>
  </aside>
  <main className="main">
   <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:26,flexWrap:"wrap"}}>
    <div><div className="eyebrow">Personal workspace / Overview</div><h1 className="serif" style={{fontSize:34,fontWeight:600,margin:"8px 0 4px"}}>Overview</h1><div className="muted" style={{fontSize:13}}>Your complete business activity at a glance.</div></div>
    <div style={{display:"flex",alignItems:"center",gap:10}}><span className="pill"><LockKeyhole size={12} style={{display:"inline",marginRight:4}}/>Demo preview</span><div style={{borderRadius:30,background:"#e9e0d3",padding:"10px 13px",fontWeight:700,color:"#765b3a"}}>O</div></div>
   </header>
   <div className="card" style={{background:"linear-gradient(135deg,#c85a2d,#a94325)",color:"#fff",padding:24,marginBottom:20,display:"flex",justifyContent:"space-between",alignItems:"center",gap:15}}>
    <div><div style={{fontSize:11,letterSpacing:1.5,color:"#fff0df",textTransform:"uppercase"}}>Your private index</div><div className="serif" style={{fontSize:23,margin:"8px 0"}}>Every connection. One place.</div><div style={{fontSize:13,color:"#fff4eb"}}>Companies, people, official communication, documents and personal notes.</div></div><Database size={40} color="#fff0df" className="hide-mobile"/>
   </div>
   <section style={{marginBottom:22}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:12,marginBottom:12}}><div><div style={{fontWeight:700}}>Your records</div><div className="muted" style={{fontSize:12,marginTop:4}}>Live totals for each section</div></div><span className="pill">5 categories</span></div>
    <div className="grid4" style={{gap:12}}>
     {metrics.map(({label,value,sub,Icon,href})=><a href={href} className="card" key={label} style={{textDecoration:"none",color:"inherit",display:"block"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span className="muted" style={{fontSize:12}}>{label}</span><Icon size={18} className="gold"/></div>
      <div className="metric" style={{margin:"13px 0 4px"}}>{value}</div><div className="muted" style={{fontSize:11}}>{sub}</div>
     </a>)}
    </div>
   </section>
   <div className="layout2">
    <section className="card">
     <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,gap:10}}><div><div style={{fontWeight:700}}>Recently added records</div><div className="muted" style={{fontSize:12,marginTop:4}}>Your latest companies, people, letters and files</div></div><Clock3 size={18} className="gold"/></div>
     <EmptyState title="No records added yet" description="When you add a company, worker, correspondence entry, diary note or document, your latest activity will appear here." href="/companies" action="Add your first company"/>
    </section>
    <section className="card">
     <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,gap:10}}><div><div style={{fontWeight:700}}>Upcoming work & reminders</div><div className="muted" style={{fontSize:12,marginTop:4}}>Important dates and follow-ups</div></div><CalendarDays size={18} className="gold"/></div>
     <EmptyState title="No upcoming reminders" description="Your important tasks, follow-ups and dates will be listed here when you add them." href="/diary" action="Add a diary note"/>
    </section>
   </div>
   <section className="card" style={{marginTop:16}}>
    <div style={{fontWeight:700,marginBottom:12}}>Quick access</div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10}}>
     {[[Building2,"Add company","/companies"],[Users,"Add worker","/workers"],[Mail,"Record correspondence","/correspondence"],[NotebookPen,"Write diary note","/diary"],[FileText,"Open documents","/documents"]].map(([Icon,label,href]:any)=><a href={href} key={label} style={{display:"flex",alignItems:"center",gap:9,padding:12,border:"1px solid #eee4d8",borderRadius:10,textDecoration:"none",color:"#55483d",fontSize:12}}><Icon size={16} className="gold"/>{label}<ArrowUpRight size={13} style={{marginLeft:"auto"}}/></a>)}
    </div>
   </section>
   <div className="muted" style={{fontSize:11,marginTop:20}}>PRIVATE BUSINESS DIARY · OVERVIEW · Counts will populate when records are connected to the database.</div>
  </main>
 </div>
}