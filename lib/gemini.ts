import { GoogleGenerativeAI } from "@google/generative-ai";
// import { GoogleGenAI } from "@google/genai";

const apikey = process.env.GEMINI_API_KEY;
if (!apikey) {
  throw new Error("GEMINI API KEY is not set in envoriment variables");
}

// const geminiAi = new GoogleGenAI(apikey);
const geminiAi = new GoogleGenerativeAI(apikey);

export async function analyeWithGemini(
  text: string,
  analysisType: "summary" | "qa" | "sentiment" | "entities" | "extract",
) {
  try {
    const model = geminiAi.getGenerativeModel({
      model: "gemini-3.8-flash",
      // model: "gemini-2.5-flash",
    });

    const prompts = {
      summary: `Please provide a comprehensive summary of the following document. Include main points, key findings, and conclusions:\n\n${text}`,
      qa: `Based on the following document, generate 5 important questions and their answers:\n\n${text}`,
      sentiment: `Analyze the sentiment and tone of the following document. Provide overall sentiment (positive/negative/neutral) and key emotional tones detected:\n\n${text}`,
      entities: `Extract all named entities (people, organizations, locations, dates, etc.) from the following document:\n\n${text}`,
      extract: `Extract key information from the following document in structured format:\n\n${text}`,
    };

    const prompt = prompts[analysisType];
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.log("Gemini Error:", error);
    return `Could not analyze for ${analysisType}`;
  }
}
