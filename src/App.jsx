import { useState } from "react";
const FONT_LINK = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";
const C = { bg: "#0D0F12", card: "#161A1F", border: "#252A31", accent: "#00E5A0", muted: "#6B7280", text: "#F0F2F5", textDim: "#9CA3AF", rust: "#FF6B4A", gold: "#F5C842", purple: "#A78BFA" };
const KEYWORDS = ["SaaS organic growth","revenue attribution software","organic marketing analytics","SaaS founder journey","software organic traffic","marketing attribution tool","SaaS SEO strategy","inbound marketing software"];
export default function ContentIdeas() {
const [ideas, setIdeas] = useState([]);
const [loading, setLoading] = useState(false);
const [stage, setStage] = useState("");
const [error, setError] = useState(null);
const [saved, setSaved] = useState([]);
const [youtubeKey, setYoutubeKey] = useState("");
const [showKeyInput, setShowKeyInput] = useState(false);
const [selectedIdea, setSelectedIdea] = useState(null);
const [scriptLoading, setScriptLoading] = useState(false);
const [script, setScript] = useState(null);
const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY;
async function callGemini(prompt) {
const res = await fetch(https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, maxOutputTokens: 4000 } }) });
const data = await res.json();
return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}
async function fetchReddit(keyword) {
try {
const res = await fetch(https://www.reddit.com/search.json?q=${encodeURIComponent(keyword)}&sort=top&t=month&limit=5, { headers: { Accept: "application/json" } });
const data = await res.json();
return (data?.data?.children || []).map((p) => ({ platform: "Reddit", title: p.data.title, channel: r/${p.data.subreddit}, description: p.data.selftext?.slice(0, 120) }));
} catch { return []; }
}
async function generateIdeas() {
setLoading(true); setError(null); setIdeas([]); setSelectedIdea(null); setScript(null);
try {
setStage("Scanning Reddit for trending content…");
const kw1 = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
const kw2 = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
const [rd1, rd2] = await Promise.all([fetchReddit(kw1), fetchReddit(kw2)]);
const allContent = [...rd1, ...rd2].slice(0, 20);
setStage("Analyzing viral patterns with Gemini…");
const contextBlock = allContent.length > 0 ? Trending content:\n\n${allContent.map((c, i) => i+1.[{i + 1}. [
i+1.[{c.platform}] "${c.title}" — ${c.channel}).join("\n")} : "Generate ideas based on your knowledge of SaaS founders and organic marketing.";
const prompt = You are a content strategist for a SaaS founder building a software tool for organic revenue attribution.\n\nTarget audience: SaaS founders and growth marketers who want to prove organic ROI.\n\n${contextBlock}\n\nGenerate exactly 10 original short-form video ideas. Return ONLY a valid JSON array, no markdown, no code fences. Each object:\n{"title":"short hook title","hook":"first 3 seconds line","format":"Talking head","angle":"why this performs","script_outline":["point 1","point 2","point 3"],"cta":"end call to action","difficulty":"Easy","estimated_views_potential":"High"};
const raw = await callGemini(prompt);
const clean = raw.replace(/json|/g, "").trim();
setIdeas(JSON.parse(clean)); setStage("");
} catch (e) { setError("Error: " + e.message); setStage(""); }
finally { setLoading(false); }
}
async function generateScript(idea) {
setScriptLoading(true); setScript(null);
try {
const text = await callGemini(Write a short-form video script. Creator: SaaS founder building organic revenue attribution tool. First person, conversational.\n\nTitle: ${idea.title}\nHook: ${idea.hook}\nOutline: ${idea.script_outline.join(", ")}\nCTA: ${idea.cta}\n\nFormat: [HOOK] / [BODY] / [CTA]. Under 150 words. Plain text only.);
setScript(text);
} catch (e) { setScript("Error: " + e.message); }
finally { setScriptLoading(false); }
}
const pColor = (p) => p === "Viral" ? C.accent : p === "High" ? C.gold : p === "Medium" ? C.purple : C.muted;
const dColor = (d) => d === "Easy" ? C.accent : d === "Medium" ? C.gold : C.rust;
return (
<div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"Inter,sans-serif",paddingBottom:60}}>
<div style={{borderBottom:1px solid ${C.border},padding:"20px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,background:C.bg,zIndex:10}}>
<div style={{display:"flex",alignItems:"center",gap:12}}>
<div style={{width:32,height:32,borderRadius:6,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>✦</div>
<div><div style={{fontSize:18,fontWeight:600}}>Content Engine</div><div style={{fontSize:11,color:C.muted}}>Organic revenue attribution niche</div></div>
</div>
<button onClick={generateIdeas} disabled={loading} style={{padding:"8px 20px",background:loading?C.border:C.accent,color:loading?C.muted:"#000",border:"none",borderRadius:4,fontSize:13,fontWeight:700,cursor:loading?"not-allowed":"pointer"}}>{loading?"Generating…":"Generate ideas"}</button>
</div>
{loading && <div style={{margin:"60px auto",textAlign:"center"}}><div style={{width:48,height:48,border:2px solid ${C.border},borderTop:2px solid ${C.accent},borderRadius:"50%",margin:"0 auto 16px",animation:"spin 1s linear infinite"}}/><style>{@keyframes spin{to{transform:rotate(360deg)}}}</style><div style={{color:C.accent,fontSize:13}}>{stage}</div></div>}
{error && <div style={{margin:"24px 32px",padding:16,background:"rgba(255,107,74,0.1)",border:1px solid ${C.rust},borderRadius:6,fontSize:13,color:C.rust}}>{error}</div>}
{!loading && ideas.length === 0 && !error && <div style={{margin:"80px auto",textAlign:"center",maxWidth:480,padding:"0 24px"}}><div style={{fontSize:48,marginBottom:16}}>✦</div><div style={{fontSize:24,fontWeight:600,marginBottom:8}}>Ready to go viral</div><div style={{fontSize:14,color:C.muted,lineHeight:1.6}}>Click Generate to get 10 ready-to-film video ideas for your niche.</div></div>}
{ideas.length > 0 && (
<div style={{padding:"24px 32px"}}>
<div style={{fontSize:12,color:C.muted,marginBottom:16,textTransform:"uppercase",letterSpacing:"0.08em"}}>{ideas.length} ideas · click any to expand</div>
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:16}}>
{ideas.map((idea, idx) => {
const isSel = selectedIdea === idx;
const isSaved = saved.includes(idx);
return (
<div key={idx} onClick={() => { setSelectedIdea(isSel ? null : idx); setScript(null); }} style={{background:C.card,border:1px solid ${isSel?C.accent:C.border},borderRadius:8,padding:20,cursor:"pointer",gridColumn:isSel?"1 / -1":"auto"}}>
<div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
<span style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em"}}>#{String(idx+1).padStart(2,"0")} · {idea.format}</span>
<div style={{display:"flex",gap:6}}>
<span style={{fontSize:9,padding:"2px 6px",borderRadius:2,background:${pColor(idea.estimated_views_potential)}22,color:pColor(idea.estimated_views_potential),textTransform:"uppercase"}}>{idea.estimated_views_potential}</span>
<span style={{fontSize:9,padding:"2px 6px",borderRadius:2,background:${dColor(idea.difficulty)}22,color:dColor(idea.difficulty),textTransform:"uppercase"}}>{idea.difficulty}</span>
</div>
</div>
<div style={{fontSize:17,fontWeight:600,lineHeight:1.3,marginBottom:10}}>{idea.title}</div>
<div style={{fontSize:13,color:C.accent,fontStyle:"italic",lineHeight:1.5,marginBottom:10,padding:"8px 12px",background:${C.accent}11,borderLeft:2px solid ${C.accent},borderRadius:"0 4px 4px 0"}}>"{idea.hook}"</div>
<div style={{fontSize:12,color:C.textDim,lineHeight:1.5}}>{idea.angle}</div>
{isSel && (
<div style={{marginTop:16,paddingTop:16,borderTop:1px solid ${C.border}}}>
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
<div>
<div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Script outline</div>
{idea.script_outline.map((pt,i) => <div key={i} style={{display:"flex",gap:8,marginBottom:6,fontSize:13}}><span style={{color:C.accent}}>{i+1}.</span><span style={{color:C.textDim}}>{pt}</span></div>)}
</div>
<div>
<div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>End CTA</div>
<div style={{fontSize:13,color:C.textDim,padding:"10px 12px",background:C.bg,borderRadius:4,border:1px solid ${C.border}}}>{idea.cta}</div>
</div>
</div>
{script && <div style={{marginBottom:16,padding:16,background:C.bg,border:1px solid ${C.border},borderRadius:6,fontSize:13,lineHeight:1.7,color:C.textDim,whiteSpace:"pre-wrap"}}>{script}</div>}
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
<button onClick={(e)=>{e.stopPropagation();setSaved(p=>p.includes(idx)?p.filter(i=>i!==idx):[...p,idx]);}} style={{padding:"7px 14px",background:isSaved?C.accent:"transparent",color:isSaved?"#000":C.muted,border:1px solid ${isSaved?C.accent:C.border},borderRadius:4,fontSize:12,cursor:"pointer"}}>{isSaved?"✓ Saved":"Save idea"}</button>
<button onClick={(e)=>{e.stopPropagation();generateScript(idea);}} disabled={scriptLoading} style={{padding:"7px 14px",background:scriptLoading?C.border:C.purple,color:scriptLoading?C.muted:"#fff",border:"none",borderRadius:4,fontSize:12,fontWeight:600,cursor:scriptLoading?"not-allowed":"pointer"}}>{scriptLoading?"Writing…":"Write full script"}</button>
<button onClick={(e)=>{e.stopPropagation();navigator.clipboard.writeText(Title: ${idea.title}\nHook: "${idea.hook}"\nOutline:\n${idea.script_outline.map((p,i)=>${i+1}. ${p}).join("\n")}\nCTA: ${idea.cta});}} style={{padding:"7px 14px",background:"transparent",color:C.muted,border:1px solid ${C.border},borderRadius:4,fontSize:12,cursor:"pointer"}}>Copy</button>
</div>
</div>
)}
</div>
);
})}
</div>
</div>
)}
</div>
);
}
