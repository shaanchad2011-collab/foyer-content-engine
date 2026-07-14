import { useState } from "react";

const FONT_LINK =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";

const C = {
  bg: "#0D0F12",
  card: "#161A1F",
  border: "#252A31",
  accent: "#00E5A0",
  accentDim: "#00B87D",
  muted: "#6B7280",
  text: "#F0F2F5",
  textDim: "#9CA3AF",
  rust: "#FF6B4A",
  gold: "#F5C842",
  purple: "#A78BFA",
};

const KEYWORDS = [
  "SaaS organic growth",
  "revenue attribution software",
  "organic marketing analytics",
  "SaaS founder journey",
  "software organic traffic",
  "marketing attribution tool",
  "SaaS SEO strategy",
  "inbound marketing software",
];

const PLATFORM_EMOJIS = {
  YouTube: "▶",
  Reddit: "◈",
  Generated: "✦",
};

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

  // inject fonts
  if (!document.getElementById("cig-fonts")) {
    const l = document.createElement("link");
    l.id = "cig-fonts";
    l.rel = "stylesheet";
    l.href = FONT_LINK;
    document.head.appendChild(l);
  }

  async function fetchYouTube(keyword) {
    if (!youtubeKey) return [];
    try {
      const q = encodeURIComponent(keyword);
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${q}&type=video&order=viewCount&maxResults=5&key=${youtubeKey}`
      );
      const data = await res.json();
      if (!data.items) return [];
      return data.items.map((v) => ({
        platform: "YouTube",
        title: v.snippet.title,
        channel: v.snippet.channelTitle,
        description: v.snippet.description?.slice(0, 120),
      }));
    } catch {
      return [];
    }
  }

  async function fetchReddit(keyword) {
    try {
      const q = encodeURIComponent(keyword);
      const res = await fetch(
        `https://www.reddit.com/search.json?q=${q}&sort=top&t=month&limit=5`,
        { headers: { Accept: "application/json" } }
      );
      const data = await res.json();
      return (data?.data?.children || []).map((p) => ({
        platform: "Reddit",
        title: p.data.title,
        channel: `r/${p.data.subreddit}`,
        description: p.data.selftext?.slice(0, 120),
        score: p.data.score,
      }));
    } catch {
      return [];
    }
  }

  async function generateIdeas() {
    setLoading(true);
    setError(null);
    setIdeas([]);
    setSelectedIdea(null);
    setScript(null);

    try {
      // 1. Gather trending content
      setStage("Scanning YouTube & Reddit for trending content…");
      const kw1 = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
      const kw2 = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];

      const [yt1, yt2, rd1, rd2] = await Promise.all([
        fetchYouTube(kw1),
        fetchYouTube(kw2),
        fetchReddit(kw1),
        fetchReddit(kw2),
      ]);

      const allContent = [...yt1, ...yt2, ...rd1, ...rd2].slice(0, 20);

      setStage("Analyzing viral patterns with Claude…");

      // 2. Ask Claude to generate ideas
      const contextBlock =
        allContent.length > 0
          ? `Here is trending content I found online related to this niche:\n\n${allContent
              .map(
                (c, i) =>
                  `${i + 1}. [${c.platform}] "${c.title}" — ${c.channel}${
                    c.description ? ` | "${c.description}"` : ""
                  }`
              )
              .join("\n")}`
          : "No external data was fetched (YouTube API key not provided), so generate ideas based on your knowledge of the SaaS founder and organic marketing space.";

      const prompt = `You are a content strategist for a SaaS founder building a software tool for organic revenue attribution — helping companies track which organic channels (SEO, content, social, community) actually drive revenue, not just traffic.

Their target audience: SaaS founders, growth marketers, and operators who are skeptical of paid ads and want to prove organic ROI.

${contextBlock}

Based on these trends and this niche, generate exactly 10 original content ideas for short-form video (YouTube Shorts, Instagram Reels, TikTok). Each idea should be something the founder can film themselves, speaking to camera or with a screen share.

Return ONLY a valid JSON array with no markdown, no preamble, no code fences. Each object must have:
{
  "title": "Hook-first video title (under 60 chars, curiosity-driven)",
  "hook": "First 3 seconds spoken line — must stop the scroll",
  "format": "Talking head" | "Screen share" | "Voiceover + visuals" | "Tutorial",
  "angle": "Why this will perform — one sentence",
  "script_outline": ["point 1", "point 2", "point 3"],
  "cta": "What to say at the end",
  "difficulty": "Easy" | "Medium" | "Hard",
  "estimated_views_potential": "Low" | "Medium" | "High" | "Viral"
}`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 4000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();
      const raw = data.content
        .map((b) => b.text || "")
        .join("")
        .replace(/```json|```/g, "")
        .trim();

      const parsed = JSON.parse(raw);
      setStage("");
      setIdeas(parsed);
    } catch (e) {
      setError("Something went wrong: " + e.message);
      setStage("");
    } finally {
      setLoading(false);
    }
  }

  async function generateScript(idea) {
    setScriptLoading(true);
    setScript(null);
    try {
      const prompt = `Write a complete short-form video script for this content idea. The creator is a SaaS founder building an organic revenue attribution tool. Speak in first person, conversational, no fluff.

Title: ${idea.title}
Hook: ${idea.hook}
Format: ${idea.format}
Outline: ${idea.script_outline.join(", ")}
CTA: ${idea.cta}

Write the full script with:
- [HOOK] section (first 3 seconds)
- [BODY] section (main content, 30-60 seconds)
- [CTA] section (last 5 seconds)

Keep it punchy. Under 150 words total. Return plain text only, no JSON.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 600,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();
      const text = data.content.map((b) => b.text || "").join("").trim();
      setScript(text);
    } catch (e) {
      setScript("Error generating script: " + e.message);
    } finally {
      setScriptLoading(false);
    }
  }

  function toggleSave(idx) {
    setSaved((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  const potentialColor = (p) => {
    if (p === "Viral") return C.accent;
    if (p === "High") return C.gold;
    if (p === "Medium") return C.purple;
    return C.muted;
  };

  const diffColor = (d) => {
    if (d === "Easy") return C.accent;
    if (d === "Medium") return C.gold;
    return C.rust;
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
        padding: "0 0 60px",
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: `1px solid ${C.border}`,
          padding: "20px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          background: C.bg,
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 6,
              background: C.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            ✦
          </div>
          <div>
            <div
              style={{
                fontFamily:
                  '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              Content Engine
            </div>
            <div style={{ fontSize: 11, color: C.muted }}>
              Organic revenue attribution niche
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={() => setShowKeyInput(!showKeyInput)}
            style={{
              padding: "6px 12px",
              background: "transparent",
              border: `1px solid ${C.border}`,
              borderRadius: 4,
              color: C.muted,
              fontSize: 11,
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              cursor: "pointer",
            }}
          >
            {youtubeKey ? "✓ YT API" : "+ YT API key"}
          </button>
          {saved.length > 0 && (
            <div
              style={{
                padding: "6px 12px",
                background: C.border,
                borderRadius: 4,
                fontSize: 11,
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                color: C.accent,
              }}
            >
              {saved.length} saved
            </div>
          )}
          <button
            onClick={generateIdeas}
            disabled={loading}
            style={{
              padding: "8px 20px",
              background: loading ? C.border : C.accent,
              color: loading ? C.muted : "#000",
              border: "none",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 150ms",
              letterSpacing: "-0.01em",
            }}
          >
            {loading ? "Generating…" : "Generate ideas"}
          </button>
        </div>
      </div>

      {/* YouTube API key input */}
      {showKeyInput && (
        <div
          style={{
            margin: "16px 32px",
            padding: 16,
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 6,
          }}
        >
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>
            YouTube Data API v3 key (optional — get free at
            console.cloud.google.com → Enable YouTube Data API v3 → Credentials)
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={youtubeKey}
              onChange={(e) => setYoutubeKey(e.target.value)}
              placeholder="AIza..."
              style={{
                flex: 1,
                padding: "8px 12px",
                background: C.bg,
                border: `1px solid ${C.border}`,
                borderRadius: 4,
                color: C.text,
                fontSize: 13,
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              }}
            />
            <button
              onClick={() => setShowKeyInput(false)}
              style={{
                padding: "8px 16px",
                background: C.accent,
                color: "#000",
                border: "none",
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div
          style={{
            margin: "60px auto",
            textAlign: "center",
            maxWidth: 400,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              border: `2px solid ${C.border}`,
              borderTop: `2px solid ${C.accent}`,
              borderRadius: "50%",
              margin: "0 auto 16px",
              animation: "spin 1s linear infinite",
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ color: C.accent, fontSize: 13, fontWeight: 500 }}>
            {stage}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            margin: "24px 32px",
            padding: 16,
            background: "rgba(255,107,74,0.1)",
            border: `1px solid ${C.rust}`,
            borderRadius: 6,
            fontSize: 13,
            color: C.rust,
          }}
        >
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && ideas.length === 0 && !error && (
        <div
          style={{
            margin: "80px auto",
            textAlign: "center",
            maxWidth: 480,
            padding: "0 24px",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>✦</div>
          <div
            style={{
              fontFamily:
                '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              marginBottom: 8,
            }}
          >
            Ready to go viral
          </div>
          <div
            style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 24 }}
          >
            Click Generate to scan trending content and get 10 ready-to-film
            video ideas for your organic revenue attribution niche.
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {["YouTube trends", "Reddit insights", "Claude analysis"].map(
              (t) => (
                <span
                  key={t}
                  style={{
                    padding: "4px 10px",
                    background: C.card,
                    border: `1px solid ${C.border}`,
                    borderRadius: 20,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                  }}
                >
                  {t}
                </span>
              )
            )}
          </div>
        </div>
      )}

      {/* Ideas grid */}
      {ideas.length > 0 && (
        <div style={{ padding: "24px 32px" }}>
          <div
            style={{
              fontSize: 12,
              color: C.muted,
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              marginBottom: 16,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {ideas.length} ideas generated · click any to expand
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: 16,
            }}
          >
            {ideas.map((idea, idx) => {
              const isSelected = selectedIdea === idx;
              const isSaved = saved.includes(idx);
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedIdea(isSelected ? null : idx);
                    setScript(null);
                  }}
                  style={{
                    background: C.card,
                    border: `1px solid ${isSelected ? C.accent : C.border}`,
                    borderRadius: 8,
                    padding: 20,
                    cursor: "pointer",
                    transition: "border-color 150ms",
                    gridColumn: isSelected ? "1 / -1" : "auto",
                  }}
                >
                  {/* Card header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{
                        fontFamily:
                          '"JetBrains Mono", ui-monospace, monospace',
                        fontSize: 10,
                        color: C.muted,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      #{String(idx + 1).padStart(2, "0")} · {idea.format}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span
                        style={{
                          fontSize: 9,
                          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                          padding: "2px 6px",
                          borderRadius: 2,
                          background: `${potentialColor(idea.estimated_views_potential)}22`,
                          color: potentialColor(idea.estimated_views_potential),
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {idea.estimated_views_potential}
                      </span>
                      <span
                        style={{
                          fontSize: 9,
                          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                          padding: "2px 6px",
                          borderRadius: 2,
                          background: `${diffColor(idea.difficulty)}22`,
                          color: diffColor(idea.difficulty),
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {idea.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <div
                    style={{
                      fontFamily:
                        '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
                      fontSize: 17,
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      lineHeight: 1.3,
                      marginBottom: 10,
                      color: C.text,
                    }}
                  >
                    {idea.title}
                  </div>

                  {/* Hook */}
                  <div
                    style={{
                      fontSize: 13,
                      color: C.accent,
                      fontStyle: "italic",
                      lineHeight: 1.5,
                      marginBottom: 10,
                      padding: "8px 12px",
                      background: `${C.accent}11`,
                      borderLeft: `2px solid ${C.accent}`,
                      borderRadius: "0 4px 4px 0",
                    }}
                  >
                    "{idea.hook}"
                  </div>

                  {/* Angle */}
                  <div
                    style={{
                      fontSize: 12,
                      color: C.textDim,
                      lineHeight: 1.5,
                      marginBottom: 12,
                    }}
                  >
                    {idea.angle}
                  </div>

                  {/* Expanded content */}
                  {isSelected && (
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 16,
                        borderTop: `1px solid ${C.border}`,
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: 16,
                          marginBottom: 20,
                        }}
                      >
                        {/* Script outline */}
                        <div>
                          <div
                            style={{
                              fontFamily:
                                '"JetBrains Mono", ui-monospace, monospace',
                              fontSize: 10,
                              color: C.muted,
                              textTransform: "uppercase",
                              letterSpacing: "0.08em",
                              marginBottom: 8,
                            }}
                          >
                            Script outline
                          </div>
                          {idea.script_outline.map((pt, i) => (
                            <div
                              key={i}
                              style={{
                                display: "flex",
                                gap: 8,
                                marginBottom: 6,
                                fontSize: 13,
                                lineHeight: 1.4,
                              }}
                            >
                              <span style={{ color: C.accent, flexShrink: 0 }}>
                                {i + 1}.
                              </span>
                              <span style={{ color: C.textDim }}>{pt}</span>
                            </div>
                          ))}
                        </div>

                        {/* CTA */}
                        <div>
                          <div
                            style={{
                              fontFamily:
                                '"JetBrains Mono", ui-monospace, monospace',
                              fontSize: 10,
                              color: C.muted,
                              textTransform: "uppercase",
                              letterSpacing: "0.08em",
                              marginBottom: 8,
                            }}
                          >
                            End CTA
                          </div>
                          <div
                            style={{
                              fontSize: 13,
                              color: C.textDim,
                              lineHeight: 1.5,
                              padding: "10px 12px",
                              background: C.bg,
                              borderRadius: 4,
                              border: `1px solid ${C.border}`,
                            }}
                          >
                            {idea.cta}
                          </div>
                        </div>
                      </div>

                      {/* Script section */}
                      {script && (
                        <div
                          style={{
                            marginBottom: 16,
                            padding: 16,
                            background: C.bg,
                            border: `1px solid ${C.border}`,
                            borderRadius: 6,
                            fontSize: 13,
                            lineHeight: 1.7,
                            color: C.textDim,
                            whiteSpace: "pre-wrap",
                            fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
                          }}
                        >
                          {script}
                        </div>
                      )}

                      {/* Action buttons */}
                      <div
                        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSave(idx);
                          }}
                          style={{
                            padding: "7px 14px",
                            background: isSaved ? C.accent : "transparent",
                            color: isSaved ? "#000" : C.muted,
                            border: `1px solid ${isSaved ? C.accent : C.border}`,
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: isSaved ? 700 : 400,
                            cursor: "pointer",
                          }}
                        >
                          {isSaved ? "✓ Saved" : "Save idea"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            generateScript(idea);
                          }}
                          disabled={scriptLoading}
                          style={{
                            padding: "7px 14px",
                            background: scriptLoading ? C.border : C.purple,
                            color: scriptLoading ? C.muted : "#fff",
                            border: "none",
                            borderRadius: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: scriptLoading ? "not-allowed" : "pointer",
                          }}
                        >
                          {scriptLoading ? "Writing script…" : "Write full script"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const text = `Title: ${idea.title}\n\nHook: "${idea.hook}"\n\nFormat: ${idea.format}\n\nOutline:\n${idea.script_outline.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n\nCTA: ${idea.cta}`;
                            navigator.clipboard.writeText(text);
                          }}
                          style={{
                            padding: "7px 14px",
                            background: "transparent",
                            color: C.muted,
                            border: `1px solid ${C.border}`,
                            borderRadius: 4,
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          Copy
                        </button>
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
