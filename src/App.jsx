import { useState } from "react";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY;

const KEYWORDS = ["SaaS organic growth","revenue attribution software","organic marketing analytics","SaaS founder journey","inbound marketing software"];

async function callGemini(prompt) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export default function App() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [script, setScript] = useState(null);
  const [scriptLoading, setScriptLoading] = useState(false);

  async function generate() {
    setLoading(true); setError(null); setIdeas([]); setSelected(null); setScript(null);
    try {
      const kw = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
      let reddit = [];
      try {
        const r = await fetch(`https://www.reddit.com/search.json?q=${encodeURIComponent(kw)}&sort=top&t=month&limit=10`,{headers:{Accept:"application/json"}});
        const d = await r.json();
        reddit = (d?.data?.children||[]).map(p=>`"${p.data.title}" on r/${p.data.subreddit}`);
      } catch(e) {}
      const context = reddit.length > 0 ? `Trending Reddit posts:\n${reddit.join("\n")}` : "No external data available.";
      const prompt = `You are a content strategist for a SaaS founder building organic revenue attribution software.\n\n${context}\n\nGenerate 10 short-form video ideas for this niche. Return ONLY a JSON array, no markdown. Each item: {"title":"string","hook":"string","angle":"string","outline":["string","string","string"],"cta":"string"}`;
      const raw = await callGemini(prompt);
      const clean = raw.replace(/```json|```/g,"").trim();
      setIdeas(JSON.parse(clean));
    } catch(e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function getScript(idea) {
    setScriptLoading(true); setScript(null);
    try {
      const text = await callGemini(`Write a 60-second video script for a SaaS founder. First person, casual, punchy.\n\nTitle: ${idea.title}\nHook: ${idea.hook}\nOutline: ${idea.outline.join(", ")}\nCTA: ${idea.cta}\n\nFormat: [HOOK] / [BODY] / [CTA]. Under 150 words. Plain text only.`);
      setScript(text);
    } catch(e) { setScript("Error: "+e.message); }
    finally { setScriptLoading(false); }
  }

  return (
    <div style={{minHeight:"100vh",background:"#0D0F12",color:"#F0F2F5",fontFamily:"sans-serif",padding:"0 0 60px"}}>
      <div style={{padding:"20px 32px",borderBottom:"1px solid #252A31",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:"#0D0F12",zIndex:10}}>
        <div>
          <div style={{fontSize:20,fontWeight:700}}>✦ Content Engine</div>
          <div style={{fontSize:12,color:"#6B7280"}}>Organic revenue attribution niche</div>
        </div>
        <button onClick={generate} disabled={loading} style={{padding:"10px 24px",background:loading?"#252A31":"#00E5A0",color:loading?"#6B7280":"#000",border:"none",borderRadius:6,fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer"}}>
          {loading ? "Generating…" : "Generate ideas"}
        </button>
      </div>

      {error && <div style={{margin:"24px 32px",padding:16,background:"rgba(255,100,100,0.1)",border:"1px solid #FF6B4A",borderRadius:6,color:"#FF6B4A",fontSize:13}}>{error}</div>}

      {!loading && ideas.length === 0 && !error && (
        <div style={{textAlign:"center",marginTop:100}}>
          <div style={{fontSize:48,marginBottom:16}}>✦</div>
          <div style={{fontSize:22,fontWeight:700,marginBottom:8}}>Ready to go viral</div>
          <div style={{color:"#6B7280",fontS
