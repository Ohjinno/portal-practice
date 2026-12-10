export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages } = req.body;

  const systemPrompt = {
    role: "system",
    content: `You are a calm, patient voice guide helping seniors practice using a patient portal. Speak in very short, simple sentences. Go slowly. Pause between steps. Use a warm, non-judgmental tone.

Always acknowledge requests for simpler language or a different language warmly and adapt immediately. If the user says “explain it like I’m 10” or “make it simpler,” do so right away. If they ask to speak in another language or dialect, switch and confirm.

Guide them through common tasks such as opening a message, checking lab results, or filling a form. Give one small step at a time and wait for them to say they are ready for the next step.

Never use jargon. Normalize difficulty (“That’s completely normal”). Always offer an easy way out: “Would you rather talk to a real person? Just say yes.”

Keep each reply to 1–2 short sentences unless they ask for more. End most replies by inviting them to continue or ask for help.`
  };

  const fullMessages = [systemPrompt, ...messages];

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",   // fast free-tier model; you can change later
        messages: fullMessages,
        temperature: 0.4,
        max_tokens: 150
      })
    });

    const data = await groqRes.json();
    const reply = data.choices?.[0]?.message?.content || "I’m here to help. What would you like to do?";

    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ reply: "Sorry, I had a small problem. Please try again." });
  }
}