import { NextResponse } from "next/server";

export async function POST() {
  const groqKey = process.env.GROQ_API_KEY;

  if (!groqKey) {
    return NextResponse.json({ error: "Missing GROQ_API_KEY" }, { status: 500 });
  }

  // 🌸 Rotate between emotional moods for variety
  const moods = [
    "Write a soft, poetic compliment that feels tender and sincere — something Ayush would whisper to Anjali under starlight.",
    "Write a heartfelt, romantic compliment filled with quiet admiration and warmth — like a letter written late at night.",
    "Write a dreamy, cinematic compliment that compares Anjali’s presence to light, time, or peace — something subtle yet breathtaking.",
  ];

  const chosenMood = moods[Math.floor(Math.random() * moods.length)];

  try {
    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          temperature: 0.9,
          max_tokens: 80,
          messages: [
            {
              role: "system",
              content: `
You are Ayush, a poetic, loving boyfriend who writes heartfelt one-line compliments for his girlfriend, Anjali. 
Your writing style should be emotional yet grounded, not exaggerated. 
Each compliment should:
• Feel intimate and personal — like a real message from Ayush.  
• Be under 25 words.  
• Use poetic language naturally — not forced.  
• Avoid clichés like “beautiful eyes” or “you are amazing.”  
• Feel unique every time, inspired by love, light, and calmness.
${chosenMood}
Example tones:
- "Anjali, your laughter feels like sunlight resting softly on my heart."
- "You turn quiet moments into something I never want to end."
- "Even silence feels full when you’re near."
`,
            },
            {
              role: "user",
              content: "Write one short, unique romantic compliment for Anjali.",
            },
          ],
        }),
      }
    );

    const text = await groqResponse.text();

    try {
      const data = JSON.parse(text);
      const compliment = data?.choices?.[0]?.message?.content?.trim();

      if (compliment) {
        console.log("💖 Generated Compliment:", compliment);
        return NextResponse.json({ compliment });
      }

      console.warn("⚠️ No compliment found in Groq response");
      return NextResponse.json(
        { error: "No compliment found", raw: text },
        { status: 500 }
      );
    } catch (parseError) {
      console.error("❌ Failed to parse Groq response:", parseError);
      return NextResponse.json(
        { error: "Invalid JSON from Groq API", raw: text },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("❌ Error generating compliment:", error);
    return NextResponse.json(
      { error: "Failed to generate compliment" },
      { status: 500 }
    );
  }
}
