import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./AuthContext";
import * as API from "./api";

// ── Design Tokens ─────────────────────────────────────────
const C = {
  primary:"#00E5FF",primaryDark:"#00B8D9",secondary:"#7C3AED",
  accent:"#10B981",danger:"#EF4444",warning:"#F59E0B",
  bg:"#0A0F1E",bgCard:"#0F1729",bgHover:"#151F38",
  border:"#1E2D4F",borderL:"#243558",
  text:"#E2E8F0",muted:"#64748B",dim:"#94A3B8",
};

// ── Utils ─────────────────────────────────────────────────
const isPeak = (t) => { const h=parseInt(t); return (h>=8&&h<=10)||(h>=17&&h<=20); };
const addMins = (t, m) => { const [h,min]=t.split(":").map(Number),tot=h*60+min+m; return `${String(Math.floor(tot/60)%24).padStart(2,"0")}:${String(tot%60).padStart(2,"0")}`; };
const calcPrice = (s,type,dur,start) => parseFloat(((type==="DC"?s.priceDC:s.priceAC)*dur*(isPeak(start.split(":")[0])?s.peakMultiplier:1)).toFixed(2));
const fmt = (n) => n>=1000?`₹${(n/1000).toFixed(1)}K`:`₹${n}`;

// ── Icons ─────────────────────────────────────────────────
const I = ({n,s=20,c="currentColor"}) => {
  const d={
    zap:<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>,
    map:<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    grid:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    cal:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    user:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    bar:<><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></>,
    plus:<><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    edit:<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    heart:<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    nav:<polygon points="3 11 22 2 13 21 11 13 3 11"/>,
    x:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check:<polyline points="20 6 9 17 4 12"/>,
    trend:<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    act:<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    menu:<><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    out:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    users:<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    dollar:<><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    trash:<><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></>,
    refresh:<><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
    star:<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d[n]||<circle cx="12" cy="12" r="10"/>}</svg>;
};

// ── Reusable UI ───────────────────────────────────────────
const Card=({children,style={},onClick})=>(
  <div onClick={onClick} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,padding:20,transition:"all .2s",cursor:onClick?"pointer":"default",...style}}>{children}</div>
);
const Badge=({label,color=C.primary})=>(
  <span style={{fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:20,background:`${color}20`,color,textTransform:"uppercase",letterSpacing:".5px"}}>{label}</span>
);
const Spin=()=>(
  <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:48}}>
    <div style={{width:36,height:36,border:`3px solid ${C.border}`,borderTop:`3px solid ${C.primary}`,borderRadius:"50%",animation:"spin .8s linear infinite"}}/>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);
const Stat=({icon,label,value,sub,color=C.primary})=>(
  <Card>
    <div style={{width:44,height:44,borderRadius:12,background:`${color}15`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:16}}><I n={icon} s={22} c={color}/></div>
    <div style={{fontSize:26,fontWeight:700,letterSpacing:"-1px"}}>{value}</div>
    <div style={{fontSize:13,color:C.muted,marginTop:4}}>{label}</div>
    {sub&&<div style={{fontSize:11,color:C.dim,marginTop:2}}>{sub}</div>}
  </Card>
);
const Inp=({label,value,onChange,type="text",placeholder})=>(
  <div style={{marginBottom:16}}>
    {label&&<label style={{display:"block",fontSize:12,fontWeight:600,color:C.dim,marginBottom:6,letterSpacing:".5px",textTransform:"uppercase"}}>{label}</label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{width:"100%",padding:"10px 14px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}
      onFocus={e=>e.target.style.borderColor=C.primary} onBlur={e=>e.target.style.borderColor=C.border}/>
  </div>
);
const Sel=({label,value,onChange,options})=>(
  <div style={{marginBottom:16}}>
    {label&&<label style={{display:"block",fontSize:12,fontWeight:600,color:C.dim,marginBottom:6,letterSpacing:".5px",textTransform:"uppercase"}}>{label}</label>}
    <select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"10px 14px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:14,outline:"none",fontFamily:"inherit",cursor:"pointer"}}>
      {options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);
const Btn=({label,onClick,variant="primary",icon,size="md",disabled=false,loading=false,style={}})=>{
  const sz={sm:{padding:"6px 14px",fontSize:12},md:{padding:"10px 20px",fontSize:14},lg:{padding:"13px 28px",fontSize:15}};
  const vr={primary:{background:C.primary,color:"#0A0F1E",border:"none"},secondary:{background:"transparent",color:C.primary,border:`1px solid ${C.primary}`},danger:{background:C.danger,color:"#fff",border:"none"},ghost:{background:C.bgHover,color:C.text,border:`1px solid ${C.border}`}};
  return <button onClick={onClick} disabled={disabled||loading} style={{display:"inline-flex",alignItems:"center",gap:8,borderRadius:10,cursor:(disabled||loading)?"not-allowed":"pointer",fontWeight:600,fontFamily:"inherit",opacity:(disabled||loading)?.6:1,transition:"all .2s",...sz[size],...vr[variant],...style}}>
    {icon&&<I n={loading?"refresh":icon} s={size==="sm"?14:16} c={vr[variant].color}/>}{loading?"Wait...":label}
  </button>;
};
const Toggle=({value,onChange})=>(
  <button onClick={()=>onChange(!value)} style={{width:44,height:24,borderRadius:12,border:"none",cursor:"pointer",background:value?C.primary:C.border,position:"relative",transition:"all .25s"}}>
    <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:value?23:3,transition:"left .25s"}}/>
  </button>
);
const Alrt=({type,message})=>{
  const col={error:C.danger,success:C.accent,warning:C.warning,info:C.primary}[type]||C.primary;
  return <div style={{background:`${col}15`,border:`1px solid ${col}40`,borderRadius:10,padding:"10px 14px",fontSize:13,color:col,marginBottom:16}}>{message}</div>;
};
const PH=({title,subtitle,action})=>(
  <div style={{padding:"28px 24px 20px",display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
    <div><h1 style={{margin:0,fontSize:22,fontWeight:700,letterSpacing:"-.5px"}}>{title}</h1>{subtitle&&<p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>{subtitle}</p>}</div>
    {action}
  </div>
);
const BarChart=({data,vk,lk,color=C.primary,h=130})=>{
  const max=Math.max(...data.map(d=>d[vk]),1);
  return <div style={{display:"flex",alignItems:"flex-end",gap:6,height:h}}>
    {data.map((d,i)=>(
      <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4,height:"100%"}}>
        <div style={{flex:1,width:"100%",display:"flex",alignItems:"flex-end"}}>
          <div style={{width:"100%",height:`${(d[vk]/max)*100}%`,background:`linear-gradient(to top,${color},${color}80)`,borderRadius:"4px 4px 0 0",minHeight:4}}/>
        </div>
        <div style={{fontSize:10,color:C.muted}}>{d[lk]}</div>
      </div>
    ))}
  </div>;
};

// ── Layout ────────────────────────────────────────────────
const Layout=({children,tab,setTab,role,name,onLogout})=>{
  const [mob,setMob]=useState(window.innerWidth<768);
  const [tab768,setTab768]=useState(window.innerWidth>=768&&window.innerWidth<1024);
  const [drawer,setDrawer]=useState(false);
  useEffect(()=>{
    const fn=()=>{setMob(window.innerWidth<768);setTab768(window.innerWidth>=768&&window.innerWidth<1024);};
    window.addEventListener("resize",fn);return()=>window.removeEventListener("resize",fn);
  },[]);
  const adminNav=[{id:"dashboard",l:"Dashboard",i:"grid"},{id:"stations",l:"Stations",i:"zap"},{id:"monitor",l:"Live Monitor",i:"act"},{id:"analytics",l:"Analytics",i:"bar"},{id:"owners",l:"Owners",i:"users"}];
  const userNav=[{id:"discover",l:"Discover",i:"map"},{id:"bookings",l:"Bookings",i:"cal"},{id:"liked",l:"Liked",i:"heart"},{id:"profile",l:"Profile",i:"user"}];
  const nav=role==="admin"?adminNav:userNav;

  const SB=()=>(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{padding:"24px 20px 16px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${C.primary},${C.secondary})`,display:"flex",alignItems:"center",justifyContent:"center"}}><I n="zap" s={18} c="#fff"/></div>
          <div><div style={{fontWeight:700,fontSize:16}}>VoltGrid</div><div style={{fontSize:10,color:C.primary,fontWeight:600,letterSpacing:"1.5px",textTransform:"uppercase"}}>{role} portal</div></div>
        </div>
      </div>
      <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:"50%",background:`linear-gradient(135deg,${C.secondary},${C.primaryDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:"#fff"}}>{name?.[0]}</div>
          <div><div style={{fontSize:13,fontWeight:600}}>{name}</div><div style={{fontSize:11,color:C.muted}}>{role==="admin"?"Administrator":"EV User"}</div></div>
        </div>
      </div>
      <nav style={{flex:1,padding:"12px 10px",overflowY:"auto"}}>
        {nav.map(item=>(
          <button key={item.id} onClick={()=>{setTab(item.id);setDrawer(false);}}
            style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,border:"none",cursor:"pointer",marginBottom:2,background:tab===item.id?`${C.primary}15`:"transparent",color:tab===item.id?C.primary:C.dim}}>
            <I n={item.i} s={18} c={tab===item.id?C.primary:C.muted}/><span style={{fontSize:14,fontWeight:tab===item.id?600:400}}>{item.l}</span>
          </button>
        ))}
      </nav>
      <div style={{padding:"12px 10px",borderTop:`1px solid ${C.border}`}}>
        <button onClick={onLogout} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,border:"none",cursor:"pointer",background:"transparent",color:C.muted}}>
          <I n="out" s={18} c={C.muted}/><span style={{fontSize:14}}>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Inter',sans-serif"}}>
      {!mob&&(
        <aside style={{width:tab768?64:220,position:"fixed",top:0,bottom:0,left:0,background:C.bgCard,borderRight:`1px solid ${C.border}`,zIndex:100}}>
          {tab768?(
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"20px 0",height:"100%"}}>
              <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${C.primary},${C.secondary})`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:24}}><I n="zap" s={18} c="#fff"/></div>
              <nav style={{flex:1,display:"flex",flexDirection:"column",gap:4,alignItems:"center"}}>
                {nav.map(item=>(
                  <button key={item.id} onClick={()=>setTab(item.id)} title={item.l}
                    style={{width:44,height:44,borderRadius:10,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",background:tab===item.id?`${C.primary}20`:"transparent"}}>
                    <I n={item.i} s={20} c={tab===item.id?C.primary:C.muted}/>
                  </button>
                ))}
              </nav>
              <button onClick={onLogout} style={{width:44,height:44,borderRadius:10,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",background:"transparent"}}><I n="out" s={18} c={C.muted}/></button>
            </div>
          ):<SB/>}
        </aside>
      )}
      {mob&&drawer&&(
        <><div onClick={()=>setDrawer(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",zIndex:199}}/>
        <aside style={{position:"fixed",left:0,top:0,bottom:0,width:240,background:C.bgCard,borderRight:`1px solid ${C.border}`,zIndex:200,overflowY:"auto"}}><SB/></aside></>
      )}
      <main style={{flex:1,marginLeft:mob?0:tab768?64:220,paddingBottom:mob?80:0,minHeight:"100vh"}}>
        {mob&&(
          <div style={{position:"sticky",top:0,zIndex:90,background:C.bgCard,borderBottom:`1px solid ${C.border}`,padding:"12px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <button onClick={()=>setDrawer(true)} style={{background:"none",border:"none",cursor:"pointer",color:C.text}}><I n="menu" s={22}/></button>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:28,height:28,borderRadius:8,background:`linear-gradient(135deg,${C.primary},${C.secondary})`,display:"flex",alignItems:"center",justifyContent:"center"}}><I n="zap" s={14} c="#fff"/></div>
              <span style={{fontWeight:700,fontSize:15}}>VoltGrid</span>
            </div>
            <div style={{width:28,height:28,borderRadius:"50%",background:`linear-gradient(135deg,${C.secondary},${C.primaryDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700}}>{name?.[0]}</div>
          </div>
        )}
        <div style={{maxWidth:1280,margin:"0 auto"}}>{children}</div>
      </main>
      {mob&&(
        <nav style={{position:"fixed",bottom:0,left:0,right:0,background:C.bgCard,borderTop:`1px solid ${C.border}`,zIndex:100,display:"flex",padding:"8px 0 12px"}}>
          {nav.map(item=>(
            <button key={item.id} onClick={()=>setTab(item.id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4,border:"none",background:"transparent",cursor:"pointer",color:tab===item.id?C.primary:C.muted}}>
              <I n={item.i} s={20} c={tab===item.id?C.primary:C.muted}/><span style={{fontSize:10,fontWeight:tab===item.id?700:400}}>{item.l}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

// ── Auth Screen ───────────────────────────────────────────
const AuthScreen=()=>{
  const {login,register}=useAuth();
  const [mode,setMode]=useState("login");
  const [role,setRole]=useState("user");
  const [type,setType]=useState("Domestic");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [pw,setPw]=useState("");
  const [err,setErr]=useState("");
  const [load,setLoad]=useState(false);

  const go=async()=>{
    if(!email||!pw) return setErr("Fill all fields.");
    if(mode==="register"&&!name) return setErr("Enter your name.");
    setErr(""); setLoad(true);
    try{
      if(mode==="login") await login(email,pw);
      else await register(name,email,pw,role,type);
    }catch(e){ setErr(e.message); }
    finally{ setLoad(false); }
  };

  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{width:"100%",maxWidth:400}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{width:64,height:64,borderRadius:18,background:`linear-gradient(135deg,${C.primary},${C.secondary})`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><I n="zap" s={32} c="#fff"/></div>
          <div style={{fontSize:28,fontWeight:800,letterSpacing:"-1px"}}>VoltGrid</div>
          <div style={{fontSize:13,color:C.muted,marginTop:4}}>EV Charging · MongoDB Backend</div>
        </div>
        <Card>
          <div style={{display:"flex",gap:4,background:C.bg,borderRadius:12,padding:4,marginBottom:24}}>
            {["login","register"].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{flex:1,padding:"8px 0",borderRadius:10,border:"none",cursor:"pointer",fontSize:13,fontWeight:600,background:mode===m?C.primary:"transparent",color:mode===m?"#0A0F1E":C.muted,textTransform:"capitalize"}}>{m}</button>
            ))}
          </div>
          {err&&<Alrt type="error" message={err}/>}
          {mode==="register"&&<Inp label="Full Name" value={name} onChange={setName} placeholder="Your name"/>}
          <Inp label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com"/>
          <Inp label="Password" type="password" value={pw} onChange={setPw} placeholder="Min 6 characters"/>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:12,fontWeight:600,color:C.dim,marginBottom:8,letterSpacing:".5px",textTransform:"uppercase"}}>Access As</label>
            <div style={{display:"flex",gap:8}}>
              {[["user","⚡ User"],["admin","👑 Admin"]].map(([r,l])=>(
                <button key={r} onClick={()=>setRole(r)} style={{flex:1,padding:"10px",borderRadius:10,border:`1px solid ${role===r?C.primary:C.border}`,background:role===r?`${C.primary}15`:"transparent",color:role===r?C.primary:C.muted,cursor:"pointer",fontWeight:600,fontSize:13}}>{l}</button>
              ))}
            </div>
          </div>
          {mode==="register"&&role==="admin"&&<Sel label="Owner Type" value={type} onChange={setType} options={[{value:"Domestic",label:"Domestic"},{value:"Industrial",label:"Industrial"}]}/>}
          <Btn label={mode==="login"?"Sign In":"Create Account"} onClick={go} loading={load} style={{width:"100%"}} size="lg"/>
          <div style={{textAlign:"center",marginTop:12,fontSize:12,color:C.muted}}>Data saved to MongoDB Atlas</div>
        </Card>
      </div>
    </div>
  );
};

// ── Admin Dashboard ───────────────────────────────────────
const AdminDashboard=({stations,bookings,users})=>{
  const rev=bookings.filter(b=>b.status==="completed").reduce((s,b)=>s+(b.amount||0),0);
  const active=bookings.filter(b=>["active","pending"].includes(b.status)).length;
  return(
    <div style={{padding:"0 24px 24px"}}>
      <PH title="Dashboard" subtitle={new Date().toDateString()}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:16,marginBottom:24}}>
        <Stat icon="zap" label="Stations" value={stations.length} sub={`${stations.filter(s=>s.isOpen).length} open`} color={C.primary}/>
        <Stat icon="act" label="Active Bookings" value={active} color={C.accent}/>
        <Stat icon="dollar" label="Total Revenue" value={fmt(rev)} color={C.warning}/>
        <Stat icon="users" label="Users" value={users.length} color={C.secondary}/>
      </div>
      <Card>
        <div style={{fontSize:14,fontWeight:700,marginBottom:16}}>Stations — MongoDB</div>
        {stations.length===0?<div style={{textAlign:"center",padding:32,color:C.muted}}>No stations. Go to Stations tab to add one.</div>:(
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>
                {["Station","AC","DC","Price AC","Price DC","Status","Rating"].map(h=><th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.muted,fontWeight:600}}>{h}</th>)}
              </tr></thead>
              <tbody>
                {stations.map(s=>(
                  <tr key={s._id} style={{borderBottom:`1px solid ${C.border}40`}}>
                    <td style={{padding:"12px",fontWeight:600}}>{s.name}</td>
                    <td style={{padding:"12px",color:C.dim}}>{s.acUnits}</td>
                    <td style={{padding:"12px",color:C.dim}}>{s.dcUnits}</td>
                    <td style={{padding:"12px",color:C.dim}}>₹{s.priceAC}/hr</td>
                    <td style={{padding:"12px",color:C.dim}}>₹{s.priceDC}/hr</td>
                    <td style={{padding:"12px"}}><Badge label={s.isOpen?"Open":"Closed"} color={s.isOpen?C.accent:C.danger}/></td>
                    <td style={{padding:"12px",color:C.warning}}>★ {s.rating||"New"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

// ── Admin Stations ────────────────────────────────────────
const AdminStations=({stations,onRefresh})=>{
  const {user}=useAuth();
  const [show,setShow]=useState(false);
  const [editS,setEditS]=useState(null);
  const [saving,setSaving]=useState(false);
  const [msg,setMsg]=useState({type:"",text:""});
  const emp={name:"",address:"",lat:"",lng:"",acUnits:"4",dcUnits:"2",priceAC:"12",priceDC:"22",peakMultiplier:"1.5",isOpen:true,amenities:""};
  const [f,setF]=useState(emp);
  const sf=(k)=>(v)=>setF(p=>({...p,[k]:v}));

  const save=async()=>{
    if(!f.name||!f.address) return setMsg({type:"error",text:"Name and address required."});
    setSaving(true); setMsg({type:"",text:""});
    try{
      const body={name:f.name,address:f.address,lat:parseFloat(f.lat)||0,lng:parseFloat(f.lng)||0,acUnits:parseInt(f.acUnits)||0,dcUnits:parseInt(f.dcUnits)||0,availableAC:parseInt(f.acUnits)||0,availableDC:parseInt(f.dcUnits)||0,priceAC:parseFloat(f.priceAC)||0,priceDC:parseFloat(f.priceDC)||0,peakMultiplier:parseFloat(f.peakMultiplier)||1,isOpen:f.isOpen,amenities:f.amenities.split(",").map(a=>a.trim()).filter(Boolean)};
      if(editS){ await API.updateStation(editS._id,body); setMsg({type:"success",text:"Station updated!"}); }
      else{ await API.createStation(body); setMsg({type:"success",text:"Station added!"}); }
      setShow(false); setEditS(null); setF(emp); onRefresh();
    }catch(e){ setMsg({type:"error",text:e.message}); }
    finally{ setSaving(false); }
  };

  const openEdit=(s)=>{ setEditS(s); setF({name:s.name,address:s.address,lat:String(s.lat),lng:String(s.lng),acUnits:String(s.acUnits),dcUnits:String(s.dcUnits),priceAC:String(s.priceAC),priceDC:String(s.priceDC),peakMultiplier:String(s.peakMultiplier),isOpen:s.isOpen,amenities:(s.amenities||[]).join(", ")}); setShow(true); };

  return(
    <div style={{padding:"0 24px 24px"}}>
      <PH title="Stations" subtitle="Add & manage — saved to MongoDB"
        action={<Btn label="Add Station" icon="plus" onClick={()=>{setEditS(null);setF(emp);setShow(true);}}/>}/>
      {msg.text&&<div style={{padding:"0 0 16px"}}><Alrt type={msg.type} message={msg.text}/></div>}
      {show&&(
        <Card style={{marginBottom:20}}>
          <div style={{fontSize:15,fontWeight:700,marginBottom:16}}>{editS?"Edit":"Add"} Station</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"0 16px"}}>
            <Inp label="Name *" value={f.name} onChange={sf("name")} placeholder="EV Hub Central"/>
            <Inp label="Address *" value={f.address} onChange={sf("address")} placeholder="Full address"/>
            <Inp label="Latitude" value={f.lat} onChange={sf("lat")} placeholder="19.0760"/>
            <Inp label="Longitude" value={f.lng} onChange={sf("lng")} placeholder="72.8777"/>
            <Inp label="AC Units" type="number" value={f.acUnits} onChange={sf("acUnits")}/>
            <Inp label="DC Units" type="number" value={f.dcUnits} onChange={sf("dcUnits")}/>
            <Inp label="AC Price ₹/hr" type="number" value={f.priceAC} onChange={sf("priceAC")}/>
            <Inp label="DC Price ₹/hr" type="number" value={f.priceDC} onChange={sf("priceDC")}/>
            <Inp label="Peak Multiplier" type="number" value={f.peakMultiplier} onChange={sf("peakMultiplier")}/>
            <Inp label="Amenities (comma separated)" value={f.amenities} onChange={sf("amenities")} placeholder="WiFi, Café, Parking"/>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginTop:8}}>
            <span style={{fontSize:13,color:C.dim}}>Open:</span><Toggle value={f.isOpen} onChange={sf("isOpen")}/>
            <div style={{marginLeft:"auto",display:"flex",gap:8}}>
              <Btn label="Cancel" variant="ghost" onClick={()=>setShow(false)}/>
              <Btn label={editS?"Update":"Add Station"} onClick={save} loading={saving}/>
            </div>
          </div>
        </Card>
      )}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:16}}>
        {stations.map(s=>(
          <Card key={s._id}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
              <div><div style={{fontSize:15,fontWeight:700}}>{s.name}</div><div style={{fontSize:12,color:C.muted}}>{s.address}</div></div>
              <Toggle value={s.isOpen} onChange={async()=>{await API.updateStation(s._id,{isOpen:!s.isOpen});onRefresh();}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
              {[["AC",s.acUnits,C.accent],["DC",s.dcUnits,C.primary],["★",s.rating||0,C.warning]].map(([l,v,c])=>(
                <div key={l} style={{background:C.bg,borderRadius:8,padding:"8px 10px",textAlign:"center"}}>
                  <div style={{fontSize:16,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:10,color:C.muted}}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:12,color:C.muted}}>AC ₹{s.priceAC}/hr · DC ₹{s.priceDC}/hr</div>
              <Btn label="Edit" icon="edit" variant="ghost" size="sm" onClick={()=>openEdit(s)}/>
            </div>
          </Card>
        ))}
        {stations.length===0&&<div style={{gridColumn:"1/-1",textAlign:"center",padding:48,color:C.muted}}><I n="zap" s={48} c={C.border}/><p style={{marginTop:16}}>No stations yet.</p></div>}
      </div>
    </div>
  );
};

// ── Admin Monitor ─────────────────────────────────────────
const AdminMonitor=()=>{
  const [stations,setStations]=useState([]);
  const [load,setLoad]=useState(true);
  const fetch=async()=>{ const d=await API.getStations(); setStations(d); setLoad(false); };
  useEffect(()=>{ fetch(); const t=setInterval(fetch,10000); return()=>clearInterval(t); },[]);
  return(
    <div style={{padding:"0 24px 24px"}}>
      <PH title="Live Monitoring" subtitle="Auto-refreshes every 10s from MongoDB"
        action={<><Badge label="● LIVE" color={C.accent}/><Btn label="Refresh" icon="refresh" variant="ghost" size="sm" onClick={fetch} style={{marginLeft:8}}/></>}/>
      {load?<Spin/>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {stations.map(s=>{
          const ap=s.acUnits?(s.availableAC/s.acUnits)*100:0, dp=s.dcUnits?(s.availableDC/s.dcUnits)*100:0;
          const oc=p=>p>60?C.accent:p>30?C.warning:C.danger;
          return(
            <Card key={s._id}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                <div><div style={{fontSize:14,fontWeight:700}}>{s.name}</div><div style={{fontSize:11,color:C.muted}}>{s.address}</div></div>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:s.isOpen?C.accent:C.danger,boxShadow:s.isOpen?`0 0 6px ${C.accent}`:"none"}}/>
                  <span style={{fontSize:11,color:s.isOpen?C.accent:C.danger,fontWeight:600}}>{s.isOpen?"Open":"Closed"}</span>
                </div>
              </div>
              {[["AC Chargers",s.availableAC,s.acUnits,ap],["DC Chargers",s.availableDC,s.dcUnits,dp]].map(([l,av,tot,p])=>(
                <div key={l} style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:6}}>
                    <span style={{color:C.dim}}>{l}</span><span style={{fontWeight:600,color:oc(p)}}>{av}/{tot} free</span>
                  </div>
                  <div style={{height:8,background:C.bg,borderRadius:4,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${p}%`,background:oc(p),borderRadius:4,transition:"width .8s"}}/>
                  </div>
                </div>
              ))}
            </Card>
          );
        })}
        {stations.length===0&&<div style={{textAlign:"center",padding:48,color:C.muted}}>No stations found.</div>}
      </div>}
    </div>
  );
};

// ── Admin Analytics ───────────────────────────────────────
const AdminAnalytics=({bookings,stations})=>{
  const done=bookings.filter(b=>b.status==="completed");
  const rev=done.reduce((s,b)=>s+(b.amount||0),0);
  const avg=done.length?rev/done.length:0;
  const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const daily=days.map(day=>{
    const db=done.filter(b=>b.slotDate&&days[new Date(b.slotDate).getDay()]===day);
    return{day,revenue:db.reduce((s,b)=>s+(b.amount||0),0),bookings:db.length};
  });
  return(
    <div style={{padding:"0 24px 24px"}}>
      <PH title="Analytics" subtitle="Revenue data from MongoDB"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:16,marginBottom:24}}>
        <Stat icon="dollar" label="Total Revenue" value={fmt(rev)} color={C.primary}/>
        <Stat icon="cal" label="Completed" value={done.length} color={C.accent}/>
        <Stat icon="trend" label="Avg Session" value={`₹${avg.toFixed(0)}`} color={C.warning}/>
        <Stat icon="zap" label="Stations" value={stations.length} color={C.secondary}/>
      </div>
      <Card style={{marginBottom:16}}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:16}}>Revenue by Day</div>
        <BarChart data={daily} vk="revenue" lk="day"/>
      </Card>
      <Card>
        <div style={{fontSize:14,fontWeight:700,marginBottom:16}}>All Bookings ({bookings.length})</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>
              {["Station","Date","Time","Type","Status","Amount"].map(h=><th key={h} style={{padding:"8px 12px",textAlign:"left",color:C.muted,fontWeight:600}}>{h}</th>)}
            </tr></thead>
            <tbody>
              {bookings.slice(0,20).map(b=>(
                <tr key={b._id} style={{borderBottom:`1px solid ${C.border}40`}}>
                  <td style={{padding:"10px 12px"}}>{b.stationName||"—"}</td>
                  <td style={{padding:"10px 12px",color:C.dim}}>{b.slotDate}</td>
                  <td style={{padding:"10px 12px",color:C.dim}}>{b.startTime}–{b.endTime}</td>
                  <td style={{padding:"10px 12px"}}><Badge label={b.chargerType||"—"} color={b.chargerType==="DC"?C.primary:C.accent}/></td>
                  <td style={{padding:"10px 12px"}}><Badge label={b.status} color={{pending:C.warning,active:C.accent,completed:C.muted,cancelled:C.danger}[b.status]||C.muted}/></td>
                  <td style={{padding:"10px 12px",fontWeight:600,color:C.primary}}>₹{b.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {bookings.length===0&&<div style={{textAlign:"center",padding:32,color:C.muted}}>No bookings yet.</div>}
        </div>
      </Card>
    </div>
  );
};

const AdminOwners=({users})=>{
  const owners=users.filter(u=>u.role==="admin");
  return(
    <div style={{padding:"0 24px 24px"}}>
      <PH title="Owners" subtitle="Registered station owners from MongoDB"/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {owners.map(u=>(
          <Card key={u._id}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:44,height:44,borderRadius:"50%",background:`linear-gradient(135deg,${C.secondary},${C.primaryDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:700,color:"#fff"}}>{u.name?.[0]}</div>
              <div>
                <div style={{fontSize:14,fontWeight:700}}>{u.name}</div>
                <div style={{fontSize:12,color:C.muted}}>{u.email}</div>
                <div style={{marginTop:6}}><Badge label={u.type||"Domestic"} color={u.type==="Industrial"?C.warning:C.accent}/></div>
              </div>
            </div>
          </Card>
        ))}
        {owners.length===0&&<div style={{gridColumn:"1/-1",textAlign:"center",padding:48,color:C.muted}}><I n="users" s={48} c={C.border}/><p style={{marginTop:16}}>No owners yet.</p></div>}
      </div>
    </div>
  );
};

// ── User Discover ─────────────────────────────────────────
const UserDiscover=({stations,onBook})=>{
  const [sel,setSel]=useState(null);
  const [filter,setFilter]=useState("all");
  const list=filter==="open"?stations.filter(s=>s.isOpen):stations;
  return(
    <div style={{padding:"0 16px 24px"}}>
      <div style={{padding:"16px 0 12px"}}>
        <h1 style={{margin:0,fontSize:22,fontWeight:700}}>Find Stations</h1>
        <p style={{margin:"4px 0 0",fontSize:13,color:C.muted}}>Live from MongoDB · {stations.length} stations</p>
      </div>
      <div style={{position:"relative",height:260,background:"#0d1829",borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}`,marginBottom:16}}>
        <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(${C.border}40 1px,transparent 1px),linear-gradient(90deg,${C.border}40 1px,transparent 1px)`,backgroundSize:"40px 40px"}}/>
        <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.12}} viewBox="0 0 800 260">
          <path d="M0 130 Q200 100 400 130 Q600 160 800 130" stroke={C.primary} strokeWidth="3" fill="none"/>
          <path d="M400 0 Q420 65 400 130 Q380 195 400 260" stroke={C.primary} strokeWidth="2" fill="none"/>
        </svg>
        {list.map((s,i)=>{
          const pos=[{left:"28%",top:"45%"},{left:"56%",top:"55%"},{left:"42%",top:"24%"},{left:"70%",top:"37%"},{left:"16%",top:"63%"}];
          const p=pos[i%pos.length];
          return(
            <button key={s._id} onClick={()=>setSel(sel?._id===s._id?null:s)} style={{position:"absolute",...p,transform:"translate(-50%,-50%)",background:"none",border:"none",cursor:"pointer",zIndex:10}}>
              <div style={{width:34,height:34,borderRadius:"50% 50% 50% 0",transform:"rotate(-45deg)",background:s.isOpen?`linear-gradient(135deg,${C.primary},${C.primaryDark})`:C.muted,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:sel?._id===s._id?`0 0 0 3px ${C.primary}`:"0 4px 12px rgba(0,0,0,.4)"}}>
                <div style={{transform:"rotate(45deg)"}}><I n="zap" s={13} c="#0A0F1E"/></div>
              </div>
            </button>
          );
        })}
        {sel&&(
          <div style={{position:"absolute",bottom:10,left:10,right:10,background:"rgba(15,23,41,.97)",border:`1px solid ${C.primary}40`,borderRadius:12,padding:"12px 14px",backdropFilter:"blur(8px)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontSize:13,fontWeight:700}}>{sel.name}</div><div style={{fontSize:11,color:C.muted}}>{sel.address}</div></div>
              <div style={{display:"flex",gap:6}}>
                <Btn label="Directions" icon="nav" size="sm" variant="ghost" onClick={()=>window.open(`https://maps.google.com/?q=${sel.lat},${sel.lng}`,"_blank")}/>
                {sel.isOpen&&<Btn label="Book" size="sm" onClick={()=>onBook(sel)}/>}
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {["all","open"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{padding:"6px 14px",borderRadius:20,border:`1px solid ${filter===f?C.primary:C.border}`,background:filter===f?`${C.primary}20`:"transparent",color:filter===f?C.primary:C.muted,cursor:"pointer",fontSize:12,fontWeight:600}}>
            {f==="all"?"All Stations":"Open Now"}
          </button>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {list.map(s=>(
          <Card key={s._id} style={{padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>{s.name}</div>
                <div style={{fontSize:12,color:C.muted,marginBottom:8}}>{s.address}</div>
                <div style={{display:"flex",gap:10,fontSize:11}}>
                  <span style={{color:C.accent}}>AC {s.availableAC}/{s.acUnits}</span>
                  <span style={{color:C.primary}}>DC {s.availableDC}/{s.dcUnits}</span>
                  {s.rating>0&&<span style={{color:C.warning}}>★ {s.rating}</span>}
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:13,fontWeight:700,color:C.primary}}>₹{s.priceAC}/hr</div>
                <div style={{fontSize:10,color:C.muted,marginBottom:8}}>AC</div>
                {s.isOpen?<Btn label="Book" size="sm" onClick={()=>onBook(s)}/>:<Badge label="Closed" color={C.danger}/>}
              </div>
            </div>
          </Card>
        ))}
        {list.length===0&&<div style={{textAlign:"center",padding:48,color:C.muted}}><I n="map" s={48} c={C.border}/><p style={{marginTop:16}}>No stations found.</p></div>}
      </div>
    </div>
  );
};

// ── Booking Modal ─────────────────────────────────────────
const BookingModal=({station,onClose,onSuccess})=>{
  const {user}=useAuth();
  const [date,setDate]=useState(new Date().toISOString().split("T")[0]);
  const [start,setStart]=useState("09:00");
  const [dur,setDur]=useState("1");
  const [type,setType]=useState("AC");
  const [conflict,setConflict]=useState(null);
  const [saving,setSaving]=useState(false);
  const [done,setDone]=useState(false);
  const [err,setErr]=useState("");
  const end=addMins(start,parseFloat(dur)*60);
  const peak=isPeak(start.split(":")[0]);
  const price=calcPrice(station,type,parseFloat(dur),start);

  const book=async()=>{
    setSaving(true); setErr(""); setConflict(null);
    try{
      await API.createBooking({stationId:station._id,stationName:station.name,slotDate:date,startTime:start,endTime:end,duration:parseFloat(dur),chargerType:type,amount:price,isPeakHour:peak});
      setDone(true);
      setTimeout(()=>{onSuccess();onClose();},2000);
    }catch(e){
      if(e.message.includes("chargers are booked")) setConflict({message:e.message});
      else setErr(e.message);
    }finally{ setSaving(false); }
  };

  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:20,padding:24,width:"100%",maxWidth:400,maxHeight:"90vh",overflowY:"auto"}}>
        {done?(
          <div style={{textAlign:"center",padding:"32px 0"}}>
            <div style={{width:64,height:64,borderRadius:"50%",background:`${C.accent}20`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><I n="check" s={32} c={C.accent}/></div>
            <div style={{fontSize:20,fontWeight:700}}>Booking Confirmed!</div>
            <div style={{fontSize:13,color:C.muted,marginTop:8}}>Saved to MongoDB. Check your Bookings tab.</div>
          </div>
        ):(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div><h2 style={{margin:0,fontSize:18,fontWeight:700}}>Book a Slot</h2><div style={{fontSize:12,color:C.muted}}>{station.name}</div></div>
              <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.muted}}><I n="x" s={20}/></button>
            </div>
            {err&&<Alrt type="error" message={err}/>}
            <Inp label="Date" type="date" value={date} onChange={setDate}/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <Inp label="Start Time" type="time" value={start} onChange={setStart}/>
              <div style={{marginBottom:16}}>
                <label style={{display:"block",fontSize:12,fontWeight:600,color:C.dim,marginBottom:6,letterSpacing:".5px",textTransform:"uppercase"}}>End Time</label>
                <div style={{padding:"10px 14px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,fontSize:14,color:C.muted}}>{end}</div>
              </div>
            </div>
            <Sel label="Duration" value={dur} onChange={setDur} options={[{value:".5",label:"30 min"},{value:"1",label:"1 hour"},{value:"1.5",label:"1.5 hours"},{value:"2",label:"2 hours"},{value:"3",label:"3 hours"},{value:"4",label:"4 hours"}]}/>
            <div style={{marginBottom:16}}>
              <label style={{display:"block",fontSize:12,fontWeight:600,color:C.dim,marginBottom:8,letterSpacing:".5px",textTransform:"uppercase"}}>Charger Type</label>
              <div style={{display:"flex",gap:8}}>
                {["AC","DC"].map(t=>(
                  <button key={t} onClick={()=>setType(t)} style={{flex:1,padding:"10px",borderRadius:10,border:`1px solid ${type===t?C.primary:C.border}`,background:type===t?`${C.primary}15`:"transparent",color:type===t?C.primary:C.muted,cursor:"pointer",fontWeight:600,fontSize:13}}>
                    {t} — ₹{t==="AC"?station.priceAC:station.priceDC}/hr
                  </button>
                ))}
              </div>
            </div>
            <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:8}}>
                <span style={{color:C.muted}}>Base × {dur}hr</span><span>₹{type==="AC"?station.priceAC:station.priceDC} × {dur}</span>
              </div>
              {peak&&<div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:8}}><span style={{color:C.warning}}>⚡ Peak Surcharge</span><span style={{color:C.warning}}>×{station.peakMultiplier}</span></div>}
              <div style={{display:"flex",justifyContent:"space-between",fontSize:15,fontWeight:700,borderTop:`1px solid ${C.border}`,paddingTop:10,marginTop:4}}>
                <span>Total</span><span style={{color:C.primary}}>₹{price}</span>
              </div>
            </div>
            {conflict&&<div style={{background:`${C.danger}15`,border:`1px solid ${C.danger}40`,borderRadius:10,padding:12,marginBottom:16}}><div style={{fontSize:13,color:C.danger,fontWeight:600}}>⚠ {conflict.message}</div></div>}
            <Btn label="Confirm Booking" onClick={book} loading={saving} style={{width:"100%"}}/>
          </>
        )}
      </div>
    </div>
  );
};

// ── User Bookings ─────────────────────────────────────────
const UserBookings=()=>{
  const [bookings,setBookings]=useState([]);
  const [load,setLoad]=useState(true);
  const fetch=async()=>{ setLoad(true); const d=await API.getMyBookings(); setBookings(d); setLoad(false); };
  useEffect(()=>{ fetch(); },[]);
  const cancel=async(b)=>{ if(!window.confirm("Cancel?")) return; await API.updateBookingStatus(b._id,"cancelled"); fetch(); };
  const sc={pending:C.warning,active:C.accent,completed:C.muted,cancelled:C.danger};
  return(
    <div style={{padding:"0 16px 24px"}}>
      <PH title="My Bookings" subtitle="Persisted in MongoDB" action={<Btn label="Refresh" icon="refresh" variant="ghost" size="sm" onClick={fetch}/>}/>
      {load?<Spin/>:bookings.length===0?(
        <div style={{textAlign:"center",padding:48,color:C.muted}}><I n="cal" s={48} c={C.border}/><p style={{marginTop:16}}>No bookings yet.</p></div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {bookings.map(b=>(
            <Card key={b._id} style={{padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                <div><div style={{fontSize:14,fontWeight:700}}>{b.stationName}</div><div style={{fontSize:12,color:C.muted}}>{b.slotDate} · {b.startTime}–{b.endTime}</div></div>
                <Badge label={b.status} color={sc[b.status]||C.muted}/>
              </div>
              <div style={{display:"flex",gap:12,alignItems:"center",fontSize:12}}>
                <span style={{color:C.dim}}>⚡ {b.chargerType}</span>
                <span style={{color:C.dim}}>⏱ {b.duration}hr</span>
                {b.isPeakHour&&<span style={{color:C.warning}}>📈 Peak</span>}
                <span style={{marginLeft:"auto",fontWeight:700,color:C.primary}}>₹{b.amount}</span>
                {b.status==="pending"&&<button onClick={()=>cancel(b)} style={{background:"none",border:"none",cursor:"pointer"}}><I n="trash" s={14} c={C.danger}/></button>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ── User Liked ────────────────────────────────────────────
const UserLiked=({stations,onBook})=>{
  const {user,updateUser}=useAuth();
  const liked=user?.likedStations?.map(l=>typeof l==="object"?l._id:l)||[];
  const toggle=async(sid)=>{
    const res=await API.toggleLike(sid);
    updateUser({likedStations:res.likedStations});
  };
  const likedStations=stations.filter(s=>liked.includes(s._id));
  return(
    <div style={{padding:"0 16px 24px"}}>
      <PH title="Liked Stations" subtitle={`${likedStations.length} saved in MongoDB`}/>
      {likedStations.length===0?(
        <div style={{textAlign:"center",padding:48,color:C.muted}}><I n="heart" s={48} c={C.border}/><p style={{marginTop:16}}>No liked stations yet. Tap ♥ on any station!</p></div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {likedStations.map(s=>(
            <Card key={s._id} style={{padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>{s.name}</div>
                  <div style={{fontSize:12,color:C.muted,marginBottom:6}}>{s.address}</div>
                  {s.rating>0&&<div style={{fontSize:11,color:C.warning}}>★ {s.rating} · {s.reviewCount||0} reviews</div>}
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <button onClick={()=>toggle(s._id)} style={{background:"none",border:"none",cursor:"pointer"}}><I n="heart" s={20} c={C.danger}/></button>
                  {s.isOpen&&<Btn label="Book" size="sm" onClick={()=>onBook(s)}/>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ── User Profile ──────────────────────────────────────────
const UserProfile=({onLogout})=>{
  const {user}=useAuth();
  const [bookings,setBookings]=useState([]);
  useEffect(()=>{ API.getMyBookings().then(setBookings).catch(()=>{}); },[]);
  const spent=bookings.reduce((s,b)=>s+(b.amount||0),0);
  return(
    <div style={{padding:"0 16px 24px"}}>
      <div style={{padding:"16px 0 20px",display:"flex",alignItems:"center",gap:16}}>
        <div style={{width:64,height:64,borderRadius:"50%",background:`linear-gradient(135deg,${C.primary},${C.secondary})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:700,color:"#0A0F1E"}}>{user?.name?.[0]||"U"}</div>
        <div>
          <div style={{fontSize:20,fontWeight:700}}>{user?.name}</div>
          <div style={{fontSize:13,color:C.muted}}>{user?.email}</div>
          <div style={{marginTop:6}}><Badge label={user?.type||"User"} color={C.accent}/></div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:20}}>
        {[["Bookings",bookings.length,C.primary],["Completed",bookings.filter(b=>b.status==="completed").length,C.accent],[`₹${spent.toFixed(0)}`,"Total Spent",C.warning]].map(([v,l,c])=>(
          <div key={l} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 8px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:11,color:C.muted}}>{l}</div>
          </div>
        ))}
      </div>
      <Card style={{marginBottom:12}}>
        <div style={{fontSize:14,fontWeight:700,marginBottom:12}}>Account · MongoDB</div>
        {[["Name",user?.name],["Email",user?.email],["Role",user?.role],["Type",user?.type||"—"],["MongoDB ID",user?._id?.slice(0,20)+"..."]].map(([l,v])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${C.border}40`,fontSize:13}}>
            <span style={{color:C.muted}}>{l}</span><span style={{fontWeight:500,wordBreak:"break-all",maxWidth:"60%",textAlign:"right"}}>{v}</span>
          </div>
        ))}
      </Card>
      <Btn label="Sign Out" icon="out" variant="danger" onClick={onLogout} style={{width:"100%"}}/>
    </div>
  );
};

// ── Root App ──────────────────────────────────────────────
const AppContent=()=>{
  const {user,logout,loading}=useAuth();
  const [aTab,setATab]=useState("dashboard");
  const [uTab,setUTab]=useState("discover");
  const [stations,setStations]=useState([]);
  const [bookings,setBookings]=useState([]);
  const [users,setUsers]=useState([]);
  const [dLoad,setDLoad]=useState(false);
  const [bStation,setBStation]=useState(null);

  const load=async()=>{
    if(!user) return;
    setDLoad(true);
    try{
      const s=await API.getStations(); setStations(s);
      const b=await API.getAllBookings(); setBookings(b);
      if(user.role==="admin"){ const u=await API.getAllUsers(); setUsers(u); }
    }finally{ setDLoad(false); }
  };

  useEffect(()=>{ load(); },[user]);

  if(loading) return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
      <div style={{width:48,height:48,border:`3px solid ${C.border}`,borderTop:`3px solid ${C.primary}`,borderRadius:"50%",animation:"spin .8s linear infinite"}}/>
      <div style={{color:C.muted,fontSize:14}}>Loading VoltGrid...</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if(!user) return <AuthScreen/>;

  const role=user.role||"user";
  const name=user.name||"User";

  if(role==="admin"){
    const pages={
      dashboard:<AdminDashboard stations={stations} bookings={bookings} users={users}/>,
      stations:<AdminStations stations={stations} onRefresh={load}/>,
      monitor:<AdminMonitor/>,
      analytics:<AdminAnalytics bookings={bookings} stations={stations}/>,
      owners:<AdminOwners users={users}/>,
    };
    return(
      <Layout tab={aTab} setTab={setATab} role="admin" name={name} onLogout={logout}>
        {dLoad?<Spin/>:pages[aTab]}
      </Layout>
    );
  }

  return(
    <>
      <Layout tab={uTab} setTab={setUTab} role="user" name={name} onLogout={logout}>
        {dLoad?<Spin/>:{
          discover:<UserDiscover stations={stations} onBook={setBStation}/>,
          bookings:<UserBookings/>,
          liked:<UserLiked stations={stations} onBook={setBStation}/>,
          profile:<UserProfile onLogout={logout}/>,
        }[uTab]}
      </Layout>
      {bStation&&<BookingModal station={bStation} onClose={()=>setBStation(null)} onSuccess={()=>{setBStation(null);load();}}/>}
    </>
  );
};

export default function App(){
  return <AuthProvider><AppContent/></AuthProvider>;
}
