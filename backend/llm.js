async function generate(prompt) {
  const providers = [
    {key:process.env.GROQ_API_KEY, model:process.env.GROQ_MODEL||'openai/gpt-oss-20b', url:'https://api.groq.com/openai/v1/chat/completions'},
    {key:process.env.GEMINI_API_KEY, model:process.env.GEMINI_MODEL||'gemini-3.8-flash', url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'}
  ];
  for (const p of providers) {
    if (!p.key) continue;
    try {
      const response = await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${p.key}`},body:JSON.stringify({model:p.model,messages:[{role:'system',content:'Return only valid JSON. Use only the supplied notes; do not invent facts.'},{role:'user',content:prompt}]}),signal:AbortSignal.timeout(25000)});
      if(!response.ok) continue;
      const data=await response.json(); const raw=data.choices?.[0]?.message?.content;
      if(!raw) continue;
      return JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
    } catch { /* Try next provider. */ }
  }
  throw new Error('AI unavailable or returned invalid JSON. Check keys, quota or connection and try again.');
}

export { generate };
