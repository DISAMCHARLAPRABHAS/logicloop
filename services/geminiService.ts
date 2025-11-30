
import { GoogleGenAI, Type } from "@google/genai";
import { HintLevel, LineExplanation } from "../types";

const API_KEY = process.env.API_KEY;
let ai: GoogleGenAI | null = null;

if (API_KEY) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
    console.warn("Gemini API key not found. AI features will be disabled.");
}

const explanationSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        line: {
          type: Type.INTEGER,
          description: 'The line number of the code.',
        },
        code: {
          type: Type.STRING,
          description: 'The single line of code.',
        },
        explanation: {
          type: Type.STRING,
          description: 'A simple, beginner-friendly explanation of why this line of code exists and what it does.',
        },
      },
      required: ["line", "code", "explanation"],
    },
};

export const generateLineByLineExplanation = async (code: string): Promise<LineExplanation[]> => {
    if (!ai) return [];
    try {
        const prompt = `You are an expert programming teacher for absolute beginners. Take the following Python code and explain it line by line. Focus on the 'why' behind each line. Keep explanations concise and easy to understand. Here's the code:\n\n\`\`\`python\n${code}\n\`\`\``;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: explanationSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        return parsedJson as LineExplanation[];

    } catch (error) {
        console.error("Error generating line-by-line explanation:", error);
        return [];
    }
};


export const getHint = async (problemDescription: string, level: HintLevel): Promise<string> => {
    if (!ai) return "API Key not configured. Cannot fetch hint.";
    
    let prompt = "";
    switch (level) {
        case HintLevel.LOGIC:
            prompt = `Provide a high-level, conceptual hint for solving the following problem. Do not write any code. Just explain the logic. Problem: "${problemDescription}"`;
            break;
        case HintLevel.SKELETON:
            prompt = `Provide a basic code skeleton or detailed pseudo-code in Python to solve this problem. Do not write the full implementation. Problem: "${problemDescription}"`;
            break;
        case HintLevel.SOLUTION:
            prompt = `Provide the final, optimized solution code in Python for this problem. Add brief comments explaining the key parts. Problem: "${problemDescription}"`;
            break;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error fetching hint:", error);
        return "Sorry, I couldn't generate a hint right now. Please try again later.";
    }
};