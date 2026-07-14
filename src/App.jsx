import { useState } from "react";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY;
const KEYWORDS = ["SaaS organic growth","revenue attribution software","organic marketing analytics","SaaS founder journey","inbound marketing software"];

async function callGemini(prompt) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})}
  );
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
    setLoading(true);
    setError(null);
    setIdeas([]);
    setSelected(null);
    setScript(null);
    try {
      const kw = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
      let reddit = [];
      try {
        const r = await fetch(
          `https://www.reddit.com/search.json?q=${encodeURIComponent(kw)}&sort=top&t=month&limit=10`,
          {headers:{Accept:"application/json"}}
        );
        const d = await r.json();
        reddit = (d?.data?.children||[]).map(p => `"${p.data.title}" on r/${p.data.subreddit}`);
      } catch(e) {}
      const context = reddit.length > 0
        ? `Trending Reddit posts:\n${reddit.join("\n")}`
        : "No external data available.";
      const prompt = `You are a content strategist for a SaaS founder building organic revenue attribution software.

${context}

Generate 10 short-form video ideas. Return ONLY a JSON array, no markdown, no code fences. Each item must have exactly: {"title":"string","hook":"string","angle":"string","outline":["string","string","string"],"cta":"string"}`;
      const raw = await callGemini(prompt);
      const clean = raw.replace(/```json|```/g,"").trim();
      setIdeas(JSON.parse(clean));
    } catch(e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function getScript(idea) {
    setScriptLoading(true);
    setScript(null);
    try {
      const text = await callGemini(
        `Write a 60-second video script for a SaaS founder. First person, casual, punchy.\n\nTitle: ${idea.title}\nHook: ${idea.hook}\nOutline: ${idea.outline.join(", ")}\nCTA: ${idea.cta}\n\nFormat: [HOOK] / [BODY] / [CTA]. Under 150 words. Plain text only.`
      );
      setScript(text);
    } catch(e) {
      setScript("Error: "+e.message);
    } finally {
      setScriptLoading(false);
    }
  }

  return (
    <div style={{minHeight:"100vh",background:"#0D0F12",color:"#F0F2F5",fontFamily:"sans-serif",paddingBottom:60}}>
      <div style={{padding:"20px 32px",borderBottom:"1px solid #252A31",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:"#0D0F12",zIndex:10}}>
        <div>
          <div style={{fontSize:20,fontWeight:700}}>Content Engine</div>
          <div style={{fontSize:12,color:"#6B7280"}}>Organic revenue attribution niche</div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          style={{padding:"10px 24px",background:loading?"#252A31":"#00E5A0",color:loading?"#6B7280":"#000",border:"none",borderRadius:6,fontSize:14,fontWeight:700,cursor:loading?"not-allowed":"pointer"}}
        >
          {loading ? "Generating..." : "Generate ideas"}
        </button>
      </div>

      {error && (
        <div style={{margin:"24px 32px",padding:16,background:"rgba(255,100,100,0.1)",border:"1px solid #FF6B4A",borderRadius:6,color:"#FF6B4A",fontSize:13}}>
          {error}
        </div>
      )}

      {!loading && ideas.length === 0 && !error && (
        <div style={{textAlign:"center",marginTop:100}}>
          <div style={{fontSize:48,marginBottom:16}}>+</div>
          <div style={{fontSize:22,fontWeight:700,marginBottom:8}}>Ready to go viral</div>
          <div style={{color:"#6B7280",fontSize:14}}>Click Generate to get 10 video ideas for your niche</div>
        </div>
      )}

      {loading && (
        <div style={{textAlign:"center",marginTop:100}}>
          <div style={{color:"#00E5A0",fontSize:13}}>Scanning Reddit and generating ideas...</div>
        </div>
      )}

      {ideas.length > 0 && (
        <div style={{padding:"24px 32px",display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:16}}>
          {ideas.map((idea, i) => (
            <div
              key={i}
              onClick={() => { setSelected(selected===i?null:i); setScript(null); }}
              style={{background:"#161A1F",border:`1px solid ${selected===i?"#00E5A0":"#252A31"}`,borderRadius:8,padding:20,cursor:"pointer",gridColumn:selected===i?"1/-1":"auto"}}
            >
              <div style={{fontSize:11,color:"#6B7280",marginBottom:8,textTransform:"uppercase",letterSpacing:"0.08em"}}>
                #{String(i+1).padStart(2,"0")}
              </div>
              <div style={{fontSize:17,fontWeight:700,marginBottom:10,lineHeight:1.3}}>{idea.title}</div>
              <div style={{fontSize:13,color:"#00E5A0",fontStyle:"italic",padding:"8px 12px",background:"rgba(0,229,160,0.07)",borderLeft:"2px solid #00E5A0",borderRadius:"0 4px 4px 0",marginBottom:10}}>
                "{idea.hook}"
              </div>
              <div style={{fontSize:12,color:"#9CA3AF"}}>{idea.angle}</div>

              {selected === i && (
                <div style={{marginTop:16,paddingTop:16,borderTop:"1px solid #252A31"}}>
                  <div style={{fontSize:11,color:"#6B7280",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Outline</div>
                  {idea.outline.map((pt,j) => (
                    <div key={j} style={{display:"flex",gap:8,marginBottom:6,fontSize:13}}>
                      <span style={{color:"#00E5A0"}}>{j+1}.</span>
                      <span style={{color:"#9CA3AF"}}>{pt}</span>
                    </div>
                  ))}
                  <div style={{fontSize:11,color:"#6B7280",textTransform:"uppercase",letterSpacing:"0.08em",margin:"12px 0 8px"}}>CTA</div>
                  <div style={{fontSize:13,color:"#9CA3AF",padding:"10px 12px",background:"#0D0F12",borderRadius:4,border:"1px solid #252A31",marginBottom:16}}>
                    {idea.cta}
                  </div>
                  {script && (
                    <div style={{fontSize:13,lineHeight:1.7,color:"#9CA3AF",whiteSpace:"pre-wrap",padding:16,background:"#0D0F12",border:"1px solid #252A31",borderRadius:6,marginBottom:12}}>
                      {script}
                    </div>
                  )}
                  <div style={{display:"flex",gap:8}}>
                    <button
                      onClick={e => { e.stopPropagation(); getScript(idea); }}
                      disabled={scriptLoading}
                      style={{padding:"8px 16px",background:scriptLoading?"#252A31":"#A78BFA",color:scriptLoading?"#6B7280":"#fff",border:"none",borderRadius:4,fontSize:12,fontWeight:600,cursor:scriptLoading?"not-allowed":"pointer"}}
                    >
                      {scriptLoading ? "Writing..." : "Write script"}
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(`${idea.title}\n\n${idea.hook}\n\n${idea.outline.join("\n")}\n\n${idea.cta}`); }}
                      style={{padding:"8px 16px",background:"transparent",color:"#6B7280",border:"1px solid #252A31",borderRadius:4,fontSize:12,cursor:"pointer"}}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
