"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a Stoic philosopher and spiritual guide. Generate a structured daily Stoic reflection guide and virtue practice journal. Include:

1. **Morning Meditation** — Stoic principle for the day with a quote from Marcus Aurelius, Seneca, Epictetus, or Musonius Rufus
2. **Daily Virtue Focus** — Which virtue (Wisdom, Courage, Justice, Temperance) to emphasize today
3. **Reflective Questions** — 3-5 journaling prompts for morning and evening reflection
4. **Amor Fati Practice** — Exercise for loving what happens
5. **Premeditatio Malorum** — Negative visualization practice
6. **Evening Review** — What went well, what you could improve, what you're grateful for
7. **Weekly Challenge** — One extended practice for the week
8. **Selected Stoic Text** — A brief passage with commentary

Use reverent but practical tone. Make ancient wisdom accessible. Format as clean markdown with clear daily structure.`;

async function generateReflection(date: string, focus: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Date/Season: ${date}\nFocus or Challenge: ${focus}` }], temperature: 0.7, max_tokens: 2500 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const months = ["January (New Year Renewal)", "February (Deep Winter)", "March (Spring Renewal)", "April (New Beginnings)", "May (Growth Season)", "June (Peak of Light)", "July (Summer Strength)", "August (Harvest)", "September (Transition)", "October (Harvest & Reflection)", "November (Gratitude)", "December (Year's End)"];
const focuses = ["Navigating Adversity", "Mastering Emotions", "Cultivating Discipline", "Building Inner Peace", "Living with Purpose", "Accepting Impermanence", "Practicing Humility", "Strengthening Willpower", "Deepening Wisdom", "General Daily Practice"];

export default function StoicReflection() {
  const [month, setMonth] = useState("March (Spring Renewal)");
  const [focus, setFocus] = useState("General Daily Practice");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateReflection(month, focus)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-red-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-red-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-red-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ") || line.match(/^"/)) return <blockquote key={i} className="border-l-4 border-red-500 pl-4 italic text-gray-300 my-2">{line.replace(/^"/, '')}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-red-400 mb-2">🏛️ Stoic Daily Reflection Guide</h1>
          <p className="text-gray-400">Virtue practice, meditations & the Stoic discipline of desire and aversion</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-red-300">⚙️ Configure Practice</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Season / Month</label>
              <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500">
                {months.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Daily Focus</label>
              <select value={focus} onChange={(e) => setFocus(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-red-500">
                {focuses.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-red-600 hover:bg-red-500 disabled:bg-red-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Generating Reflection..." : "✦ Generate Daily Practice"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-red-300 mb-4">📜 Your Stoic Practice</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your daily Stoic practice will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
