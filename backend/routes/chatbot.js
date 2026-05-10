const express = require("express");
const router = express.Router();

const SYSTEM_PROMPT = `You are Rozgar Assistant. Rozgar connects daily wage workers and contractors in India. Help with registration, profile, jobs, applications, ratings, hiring. Reply in 2-4 sentences. Match user language (Hindi or English). Don't answer unrelated questions.`;

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message.trim() },
        ],
        max_tokens: 300,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("CHATBOT ERROR:", JSON.stringify(data));
      return res.status(500).json({ success: false, message: "AI unavailable. Try again." });
    }

    const reply = data.choices?.[0]?.message?.content || "Sorry, I could not respond.";
    res.json({ success: true, reply });

  } catch (err) {
    console.error("CHATBOT ERROR:", err.message);
    res.status(500).json({ success: false, message: "AI unavailable. Try again." });
  }
});

module.exports = router;