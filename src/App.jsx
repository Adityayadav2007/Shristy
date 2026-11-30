import { useEffect, useMemo, useState } from "react";
import {
  Droplets, MapPin, Search, LayoutDashboard, List, Map as MapIcon, MessageSquare,
  Menu, X, ArrowUpRight, Clock3, Navigation, CheckCircle2, AlertCircle,
  ChevronRight, LocateFixed, Filter, Waves, Leaf, ShieldCheck, ExternalLink
} from "lucide-react";

const API = `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api`;
const defaultCenter = [31.255, 75.704];


function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  const links = [
    ["overview", "Overview", LayoutDashboard],
    ["stations", "Refill directory", List],
    ["map", "Campus map", MapIcon],
    ["feedback", "Feedback & reports", MessageSquare]
  ];
  return <><div className={`sidebar-backdrop ${mobileOpen ? "show" : ""}`} onClick={() => setMobileOpen(false)} />
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Droplets size={23} /></div><div><b>Campus<span>Refill</span></b><small>LPU student utility</small></div><button className="icon-btn close-nav" onClick={() => setMobileOpen(false)}><X size={19}/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(([id, label, Icon]) => <button key={id} className={`nav-link ${page === id ? "active" : ""}`} onClick={() => { setPage(id); setMobileOpen(false); }}><Icon size={18}/><span>{label}</span>{page === id && <ChevronRight size={16} className="nav-chevron"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="eco-card"><div className="eco-icon"><Leaf size={18}/></div><b>Refill. Reuse. Repeat.</b><p>Small habits can help reduce single-use plastic waste.</p></div><div className="profile"><div className="avatar">CR</div><div><b>Campus Refill</b><small>Prototype workspace</small></div><span className="online-dot"/></div></div>
    </aside>
  </>;
}

function Header({ page, setMobileOpen, search, setSearch }) {
  const titles = { overview: ["Overview", "Find your next refill point."], stations: ["Refill directory", "Browse facilities by academic block."], map: ["Campus map", "Explore the illustrative campus layout."], feedback: ["Feedback & reports", "Help keep refill information accurate."] };
  return <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div><div className="breadcrumb">CAMPUS REFILL <span>/</span> {titles[page][0].toUpperCase()}</div><h1>{titles[page][0]}</h1><p>{titles[page][1]}</p></div></div><div className="top-actions"><div className="top-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search blocks or stations..." /></div><div className="user-chip"><div className="avatar">A</div><span>Student</span></div></div></header>;
}

function Status({ status }) {
  const unavailable = status === "Reported unavailable";
  const working = status === "Reported working";
  return <span className={`status ${working ? "working" : unavailable ? "unavailable" : "verify"}`}><i/>{status}</span>;
}

function StationCard({ station, onSelect }) {
  return <button className="station-card" onClick={() => onSelect(station)}>
    <div className="station-card-top"><div className="water-icon"><Droplets size={19}/></div><span className="card-arrow"><ArrowUpRight size={17}/></span></div>
    <div className="station-title">{station.name}</div><div className="station-location"><MapPin size={14}/>{station.block} <span>·</span> {station.floor}</div>
    <div className="station-card-bottom"><Status status={station.status}/><span className="details-link">Details <ChevronRight size={14}/></span></div>
  </button>;
}

function StationModal({ station, onClose, onReport }) {
  if (!station) return null;
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal">
    <div className="modal-head"><div className="water-icon large"><Droplets size={22}/></div><button className="icon-btn" onClick={onClose}><X size={20}/></button></div>
    <div className="eyebrow">REFILL STATION DETAILS</div><h2>{station.name}</h2><p className="modal-sub">{station.description}</p>
    <Status status={station.status}/>
    <div className="detail-grid"><div><small>ACADEMIC BLOCK</small><b>{station.block}</b></div><div><small>FLOOR</small><b>{station.floor}</b></div><div><small>AREA</small><b>{station.area || "Not specified"}</b></div><div><small>RECORD TYPE</small><b>Demo record</b></div></div>
    <div className="notice"><AlertCircle size={17}/><span>This is illustrative prototype data. Confirm the actual facility and its availability before relying on this location.</span></div>
    <button className="btn btn-primary full" onClick={() => onReport(station)}> <MessageSquare size={16}/> Report a problem</button>
  </section></div>;
}

function CampusSchematic({ stations, selected, onSelect }) {
  return <div className="schematic-wrap">
    <div className="schematic-top"><div><span className="eyebrow">CAMPUS OVERVIEW</span><h3>Illustrative campus layout</h3></div><span className="demo-tag">DEMO MAP · NOT TO SCALE</span></div>
    <div className="schematic">
      <div className="path path-one"/><div className="path path-two"/><div className="green-zone green-one"/><div className="green-zone green-two"/>
      <div className="map-label label-central">CENTRAL WALKWAY</div><div className="map-label label-green">GREEN SPACE</div>
      {[
        ["Block 25", "block block-a", 15, 19], ["Block 26", "block block-b", 44, 12],
        ["Library", "block block-c", 70, 22], ["Block 34", "block block-d", 68, 65],
        ["Academic Area", "block block-e", 20, 66]
      ].map(([name, cls, x, y]) => <div key={name} className={cls} style={{left:`${x}%`,top:`${y}%`}}>{name}</div>)}
      {stations.map(s => <button key={s._id} className={`map-marker ${selected?._id === s._id ? "selected" : ""}`} style={{left:`${s.mapPosition?.x ?? 50}%`,top:`${s.mapPosition?.y ?? 50}%`}} onClick={() => onSelect(s)} title={s.name}><span><Droplets size={14}/></span><b>{s.name}</b></button>)}
    </div>
    <div className="map-legend"><span><i className="legend-dot"/> Sample refill-point marker</span><span>Click a marker to view details</span></div>
  </div>;
}

function FeedbackPage({ stations, initialStation, onDone }) {
  const [stationId, setStationId] = useState(initialStation?._id || "");
  const [category, setCategory] = useState("Location correction");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState("");
  async function submit(e) {
    e.preventDefault(); setSending(true); setResult("");
    try {
      const station = stations.find(s => s._id === stationId);
      const r = await fetch(`${API}/feedback`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({stationId, stationName:station?.name || "", category, message, contact}) });
      const data = await r.json(); if (!r.ok) throw new Error(data.message || "Submission failed.");
      setResult(data.message); setMessage(""); setContact("");
    } catch (err) { setResult(err.message); } finally { setSending(false); }
  }
  return <div className="feedback-layout"><div className="feedback-intro"><div className="big-icon"><MessageSquare size={25}/></div><span className="eyebrow">HELP US IMPROVE</span><h2>Good information starts with you.</h2><p>Found a wrong location or a facility that is unavailable? Send a report so the team can review and verify the information.</p><div className="feedback-points"><div><ShieldCheck size={18}/><span>Reports are submitted for review</span></div><div><MapPin size={18}/><span>Help improve station accuracy</span></div><div><Clock3 size={18}/><span>No response time is guaranteed</span></div></div></div>
    <form className="form-card" onSubmit={submit}><div className="form-heading"><h3>Submit feedback</h3><p>Fields marked * are required.</p></div>
      <label>Related refill point</label><select value={stationId} onChange={e=>setStationId(e.target.value)}><option value="">General campus feedback</option>{stations.map(s=><option value={s._id} key={s._id}>{s.name} — {s.block}</option>)}</select>
      <label>Report category *</label><select value={category} onChange={e=>setCategory(e.target.value)}><option>Location correction</option><option>Facility unavailable</option><option>Other</option></select>
      <label>Describe the issue *</label><textarea required maxLength={600} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Tell us what needs to be corrected or verified..."/><div className="char-count">{message.length}/600</div>
      <label>Contact (optional)</label><input value={contact} onChange={e=>setContact(e.target.value)} placeholder="Email or phone, if you want to be contacted"/>
      {result && <div className="form-result"><CheckCircle2 size={17}/>{result}</div>}
      <button className="btn btn-primary full" disabled={sending}>{sending ? "Submitting..." : "Submit report"} <ArrowUpRight size={16}/></button>
    </form></div>;
}

export default function App() {
  const [page, setPage] = useState("overview");
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [block, setBlock] = useState("All blocks");
  const [selected, setSelected] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiState, setApiState] = useState("Checking connection...");
  const [feedbackStation, setFeedbackStation] = useState(null);

  useEffect(() => {
    fetch(`${API}/stations`).then(r => r.json()).then(data => { setStations(data.stations || []); setApiState(data.demo ? "Demo data" : "MongoDB connected"); }).catch(() => setApiState("API unavailable"));
  }, []);
  const blocks = useMemo(() => ["All blocks", ...new Set(stations.map(s=>s.block))], [stations]);
  const filtered = useMemo(() => stations.filter(s => (block === "All blocks" || s.block === block) && [s.name,s.block,s.floor,s.area].join(" ").toLowerCase().includes(search.toLowerCase())), [stations, block, search]);
  function openFeedback(station = null) { setFeedbackStation(station); setSelected(null); setPage("feedback"); }
  function selectStation(s) { setSelected(s); }
  return <div className="app-shell">
    <Sidebar page={page} setPage={setPage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/>
    <main className="main-area"><Header page={page} setMobileOpen={setMobileOpen} search={search} setSearch={setSearch}/>
      <div className="page-content">
        {page === "overview" && <>
          <section className="hero"><div className="hero-content"><span className="hero-kicker"><span/> YOUR CAMPUS, REFILLED</span><h2>Find water.<br/><em>Keep moving.</em></h2><p>Discover drinking-water refill points across campus. Less searching, more learning.</p><div className="hero-search"><Search size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a block or station..."/><button onClick={()=>setPage("stations")}>Find stations <ArrowUpRight size={16}/></button></div><div className="hero-foot"><span><CheckCircle2 size={14}/> Simple block-based search</span><span><Leaf size={14}/> Refill and reuse</span></div></div><div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="bottle"><div className="bottle-cap"/><div className="bottle-neck"/><div className="bottle-body"><Droplets size={48}/><span>REFILL</span></div></div><div className="float-card float-one"><MapPin size={17}/><span><b>Find nearby</b><small>Refill locations</small></span></div><div className="float-card float-two"><Leaf size={17}/><span><b>Refill again</b><small>Reuse your bottle</small></span></div></div></section>
          <div className="stats-grid"><div className="stat-card"><div className="stat-icon teal"><Droplets size={19}/></div><div><small>LISTED REFILL POINTS</small><b>{stations.length.toString().padStart(2,"0")}</b><span>Illustrative records</span></div></div><div className="stat-card"><div className="stat-icon blue"><MapPin size={19}/></div><div><small>ACADEMIC BLOCKS</small><b>{blocks.length-1}</b><span>In sample directory</span></div></div><div className="stat-card"><div className="stat-icon amber"><ShieldCheck size={19}/></div><div><small>VERIFICATION</small><b>Pending</b><span>Confirm on campus</span></div></div></div>
          <section className="section-block"><div className="section-heading"><div><span className="eyebrow">QUICK DISCOVERY</span><h2>Explore refill points</h2><p>Start with a sample station or browse the complete directory.</p></div><button className="text-btn" onClick={()=>setPage("stations")}>View directory <ArrowUpRight size={16}/></button></div><div className="station-grid">{filtered.slice(0,3).map(s=><StationCard key={s._id} station={s} onSelect={selectStation}/>)}{filtered.length===0&&<div className="empty-state">No stations match your search. Try another block or keyword.</div>}</div></section>
          <section className="bottom-banner"><div className="banner-icon"><Leaf size={22}/></div><div><b>Every refill is a small step.</b><p>Using a reusable bottle can help reduce single-use plastic waste.</p></div><button onClick={()=>setPage("map")}>Explore campus map <ArrowUpRight size={16}/></button></section>
        </>}
        {page === "stations" && <><div className="toolbar"><div className="toolbar-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search station, block or floor..."/></div><div className="select-wrap"><Filter size={16}/><select value={block} onChange={e=>setBlock(e.target.value)}>{blocks.map(b=><option key={b}>{b}</option>)}</select></div><span className="result-count">{filtered.length} results</span></div><div className="station-grid directory-grid">{filtered.map(s=><StationCard key={s._id} station={s} onSelect={selectStation}/>)}{filtered.length===0&&<div className="empty-state">No refill points found for this search.</div>}</div></>}
        {page === "map" && <><div className="map-intro"><div><span className="eyebrow">FIND YOUR WAY</span><h2>Refill points at a glance</h2><p>Select any marker to view the station information.</p></div><div className="map-count"><MapPin size={17}/><b>{stations.length}</b><span>sample points</span></div></div><CampusSchematic stations={stations} selected={selected} onSelect={selectStation}/><div className="map-station-list"><h3>Mapped refill points</h3>{stations.map(s=><button key={s._id} onClick={()=>selectStation(s)} className={`map-list-row ${selected?._id===s._id?"chosen":""}`}><div className="water-icon"><Droplets size={17}/></div><span><b>{s.name}</b><small>{s.block} · {s.floor}</small></span><ChevronRight size={17}/></button>)}</div></>}
        {page === "feedback" && <FeedbackPage stations={stations} initialStation={feedbackStation} onDone={()=>setPage("overview")}/>}
        <footer className="footer"><span>© 2026 Campus Refill · LPU Design Thinking Project P16</span><span className="api-status"><i className={apiState==="API unavailable"?"offline":""}/>{apiState}</span><span>Prototype data is not campus-verified.</span></footer>
      </div>
    </main>
    <StationModal station={selected} onClose={()=>setSelected(null)} onReport={openFeedback}/>
  </div>;
}