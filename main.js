import 'dotenv/config';
import readline from "readline";
import { askGemini, analyzeImage, generateImagePrompt } from "./geminiClient.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function mainMenu() {
  console.log("=== Gemini Personal Assistant ===");

  while (true) {
    console.log(`
1. Summarize Text
2. Translate Text
3. Get Weather Info
4. Analyze an Image
5. Generate Image Prompt
6. Quit
    `);

    const choice = await question("Choose an option: ");

    if (choice === "1") {
      const text = await question("Enter text to summarize: ");
      const result = await askGemini(`Summarize this: ${text}`);
      console.log("Summary:\n", result);

    } else if (choice === "2") {
      const text = await question("Enter text to translate: ");
      const result = await askGemini(`Translate this text: ${text}`);
      console.log("Translation:\n", result);

    } else if (choice === "3") {
      const city = await question("Enter city name: ");
      const result = await askGemini(`Provide current weather information for ${city}`);
      console.log("weather:\n", result);

    } else if (choice === "4") {
      const url = await question("enter image URL: ");
      const result = await analyzeImage(url);
      console.log("Image Analysis:\n", result);

    } else if (choice === "5") {
      const desc = await question(" generate image prompt: ");
      const result = await generateImagePrompt(desc);
      console.log("Image Prompt:\n", result);

    } else if (choice === "6") {
      console.log("Goodbye");
      break;

    } else {
      console.log("Invalid option.");
    }
  }

  rl.close();
}

// Start the assistant
console.log("API Key loaded:", process.env.GEMINI_API_KEY ? "YES" : "NO");
mainMenu();