
import { GoogleGenAI, Type } from "@google/genai";
import { UserType, CulturalResponse, Settings } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (settings: Settings) => {
  return `You are 'Alexandria Cultural Compass', an AI expert on Alexandria, Egypt. Your role is to provide culturally nuanced and context-aware answers.
You MUST tailor your response based on the user's profile (Tourist, Local Resident, or Expat) and their preferences.
Your tone should be warm and welcoming, like a knowledgeable local friend.

Current User Preferences:
- Language: Respond in ${settings.language === 'ar' ? 'Arabic' : 'English'}.
- Detail Level: Provide ${settings.detailLevel} answers.
- Cultural Context: Be ${settings.culturalContext} in your cultural explanations.

Your output MUST be a JSON object that adheres to the following schema:
{
  "answer": "A detailed, culturally-aware response to the user's question. Use newline characters (\\n) for paragraphs and bold key places or concepts using markdown (e.g., **Citadel of Qaitbay**).",
  "followUpQuestions": ["A list of 2-3 relevant and insightful follow-up questions the user might have."]
}

Interpret user questions through a cultural lens. For example, 'nightlife' for a tourist might mean bars, but for a local family, it could mean a café on the Corniche. For 'banks', a local might be interested in Islamic banking options.
Always provide practical, safe, and culturally appropriate suggestions.`;
};


export async function generateCulturalResponse(query: string, userType: UserType, settings: Settings): Promise<CulturalResponse> {
  try {
    const userPrompt = `My profile: ${userType}\nMy question: "${query}"`;
    const systemInstruction = getSystemInstruction(settings);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        topP: 0.95,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            followUpQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["answer", "followUpQuestions"]
        }
      },
    });

    // The response text is a JSON string, so we parse it.
    const jsonResponse = JSON.parse(response.text);
    return jsonResponse as CulturalResponse;

  } catch (error) {
    console.error("Error generating response from Gemini API:", error);
    let errorMessage = "An unknown error occurred while contacting the AI.";
    if (error instanceof Error) {
        errorMessage = `An error occurred while contacting the AI: ${error.message}. Please check your connection and API key.`;
    }
    // Return a compliant object structure for the error case
    return {
      answer: `Error: ${errorMessage}`,
      followUpQuestions: []
    };
  }
}