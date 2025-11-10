// server.js
require('dotenv').config();               // load .env first
const express = require('express');
const multer = require('multer');
const bodyParser = require('body-parser');
const GemClient = require('./Gemini-Assistant/geminiClient');

const upload = multer({ storage: multer.memoryStorage() });
const app = express();
app.use(bodyParser.json());

// Instantiate client (reads config from env)
const gemini = new GemClient({ model: process.env.GEMINI_MODEL || 'gpt-vision-lite' });

// Tool 1: general chat (conversational messages)
app.post('/chat', async (req, res) => {
  const { messages } = req.body;
  try {
    const reply = await gemini.chat(messages);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

// Tool 2: summarize text
app.post('/summarize', async (req, res) => {
  const { text } = req.body;
  try {
    const summary = await gemini.summarizeText(text);
    res.json({ summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

// Tool 3: set reminder (simple in-memory)
let reminders = [];
app.post('/set-reminder', (req, res) => {
  const { whenUtcIso, message } = req.body;
  const id = reminders.length + 1;
  reminders.push({ id, whenUtcIso, message });
  res.json({ id, status: 'scheduled' });
});

app.get('/reminders', (req, res) => res.json({ reminders }));

// Tool 4: analyze an uploaded user image (image query)
app.post('/analyze-image', upload.single('image'), async (req, res) => {
  try {
    const imageBuffer = req.file.buffer;
    const captionsAndReasoning = await gemini.analyzeImage(imageBuffer);
    res.json({ result: captionsAndReasoning });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

// Tool 5: generate an image from a text prompt
app.post('/generate-image', async (req, res) => {
  const { prompt, width = 1024, height = 1024 } = req.body;
  try {
    const imageBase64 = await gemini.generateImage(prompt, { width, height });
    res.json({ imageBase64 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

// Tool 6: quick factual lookup
app.get('/quick-fact', async (req, res) => {
  const q = req.query.q;
  try {
    const ans = await gemini.quickFact(q);
    res.json({ answer: ans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Assistant server running on :${PORT}`));