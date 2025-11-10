// geminiClient.js
import fetch from "node-fetch";
import fs from "fs";

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash"; 

//Gemini call
async function callGemini(payload) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

 
  fs.writeFileSync("gemini_response.json", JSON.stringify(data, null, 2));

  return data.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data);
}

// Summarize / Translate / Weather
export async function askGemini(text) {
  const payload = {
    contents: [
      {
        parts: [
          { text: text }
        ]
      }
    ]
  };
  return await callGemini(payload);
}

// Analyze an image (image URL)
export async function analyzeImage(imageUrl) {
  const payload = {
    contents: [
      {
        parts: [
          { text: `Describe this image: ${imageUrl}` }
        ]
      }
    ]
  };
  return await callGemini(payload);
}

// Generate image prompt 
export async function generateImagePrompt(description) {
 const payload = {
    contents: [
      {
        parts: [
          { text: `Create a detailed AI image prompt for: ${description}` }
        ]
      }
    ]
  };
  return await callGemini(payload);
}