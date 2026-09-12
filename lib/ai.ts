type Provider="auto"|"openai"|"claude"|"compare";
async function openai(system:string,prompt:string){
  if(!process.env.OPENAI_API_KEY)throw new Error("OPENAI_API_KEY non configurata");
  const res=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",messages:[{role:"system",content:system},{role:"user",content:prompt}],temperature:.4})});
  const data=await res.json();if(!res.ok)throw new Error(data?.error?.message||"Errore OpenAI");return data.choices?.[0]?.message?.content||"";
}
async function claude(system:string,prompt:string){
  if(!process.env.ANTHROPIC_API_KEY)throw new Error("ANTHROPIC_API_KEY non configurata");
  const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model:process.env.ANTHROPIC_MODEL||"claude-3-5-haiku-latest",max_tokens:3000,system,messages:[{role:"user",content:prompt}]})});
  const data=await res.json();if(!res.ok)throw new Error(data?.error?.message||"Errore Claude");return data.content?.map((x:any)=>x.text||"").join("\n")||"";
}
export async function runAI(provider:Provider,prompt:string,system="Sei Miracle AI Work, un assistente operativo chiaro, preciso e pratico. Rispondi in italiano salvo richiesta diversa."){
  if(provider==="compare"){const tasks:Promise<string>[]=[];const labels:string[]=[];if(process.env.OPENAI_API_KEY){tasks.push(openai(system,prompt));labels.push("ChatGPT")}if(process.env.ANTHROPIC_API_KEY){tasks.push(claude(system,prompt));labels.push("Claude")}if(!tasks.length)throw new Error("Nessun provider AI configurato");const values=await Promise.all(tasks);return values.map((v,i)=>`### ${labels[i]}\n\n${v}`).join("\n\n---\n\n")}
  if(provider==="openai")return openai(system,prompt);if(provider==="claude")return claude(system,prompt);if(process.env.OPENAI_API_KEY)return openai(system,prompt);if(process.env.ANTHROPIC_API_KEY)return claude(system,prompt);throw new Error("Configura OPENAI_API_KEY o ANTHROPIC_API_KEY");
}
