
const express = require("express");
const OpenAI = require("openai");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.error("API KEY TIADA. Sila semak konfigurasi rahsia.");
  process.exit(1);
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/generate", async (req, res) => {
  try {
    const { prompt, language, mode } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Sila masukkan arahan."
      });
    }

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are CODEGEN AI. Generate complete working code in ${language || "HTML"}. Mode: ${mode || "Professional"}. Return code only.`
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    res.json({
      success: true,
      code: response.choices[0].message.content
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      success: false,
      error: "Gagal menjana kod. Sila cuba lagi."
    });
  }
});

app.listen(PORT, () => {
  console.log(`CODEGEN AI running on port ${PORT}`);
});

