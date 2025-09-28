
import { 
    UserType, 
    CulturalResponse, 
    Settings, 
    HistoricalContextResponse,
    PredictedEventsResponse,
    SocialAnalysisResponse,
    TrendingTopicsResponse,
    SafetyNetResponse,
    FeedbackType
} from '../types';
import { GoogleGenAI, Type } from "@google/genai";

// Centralized configuration for n8n endpoints
const N8N_BASE_URL = process.env.REACT_APP_N8N_BASE_URL || 'https://n8n.react-creates.com'; // Using a placeholder for development

const ENDPOINTS = {
    historicalContext: '/webhook/historical-location',
    predictiveEvents: '/webhook/predictive-events',
    userActivity: '/webhook/user-activity',
    trendingTopics: '/webhook/trending-topics',
    safetyNet: '/webhook/safety-net-data',
    userFeedback: '/webhook/user-feedback',
};

if (!process.env.API_KEY) {
  // This is a placeholder for development, in production this should be handled securely
  console.warn("API_KEY environment variable not set for Gemini. Using a placeholder.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "YOUR_API_KEY_HERE" });


export class MyAlexBackendService {
  private baseUrl: string;
  private apiKey: string;
  private timeout: number;
  private retryAttempts: number;
  private cache: Map<string, { data: any; expires: number }>;
  private isOnline: boolean;

  constructor(config: { baseUrl?: string; apiKey: string; timeout?: number; retryAttempts?: number }) {
    this.baseUrl = config.baseUrl || N8N_BASE_URL;
    this.apiKey = config.apiKey;
    this.timeout = config.timeout || 15000;
    this.retryAttempts = config.retryAttempts || 3;
    this.cache = new Map();
    this.isOnline = navigator.onLine;
    this.setupConnectivityListeners();
  }

  // --- Private Utility Methods ---

  private setupConnectivityListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('[MyAlex Service] Connection restored. Processing queued items...');
      this.processPendingFeedback();
    });
    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('[MyAlex Service] Connection lost. Operating in offline mode.');
    });
  }

  private async makeApiCall(endpoint: string, data: any = null, method: 'POST' | 'GET' = 'GET') {
    if (!this.isOnline) {
      throw new Error('You are currently offline. Please check your connection.');
    }
    
    const url = `${this.baseUrl}${endpoint}`;
    
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const response = await fetch(url, {
          method: data ? 'POST' : method,
          headers: { 'Content-Type': 'application/json' },
          body: data ? JSON.stringify(data) : null,
          signal: AbortSignal.timeout(this.timeout)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        const result = await response.json();
        // Handle n8n's potential data nesting which often wraps the response
        return Array.isArray(result) && result[0]?.json ? result[0].json : result;
      } catch (error: any) {
        console.error(`[MyAlex Service] API call to ${endpoint} failed on attempt ${attempt}:`, error.message);
        if (attempt === this.retryAttempts) throw error;
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    throw new Error('API call failed after all retry attempts.');
  }
  
  // --- Gemini AI Service ---

  async getGenerativeResponse(query: string, userType: UserType, settings: Settings): Promise<CulturalResponse> {
    const systemInstruction = `You are 'Alexandria Cultural Compass', an AI expert on Alexandria, Egypt. Your role is to provide culturally nuanced and context-aware answers.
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
    
     try {
        const userPrompt = `My profile: ${userType}\nMy question: "${query}"`;
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: userPrompt,
          config: {
            systemInstruction,
            temperature: 0.7,
            topP: 0.95,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                answer: { type: Type.STRING },
                followUpQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["answer", "followUpQuestions"]
            }
          },
        });
        const parsedText = response.text.trim();
        return JSON.parse(parsedText) as CulturalResponse;
    } catch (error) {
        console.error("Error generating response from Gemini API:", error);
        let errorMessage = "An unknown error occurred while contacting the AI.";
        if (error instanceof Error) {
            errorMessage = `An error occurred while contacting the AI: ${error.message}.`;
        }
        return { answer: `Error: ${errorMessage}`, followUpQuestions: [] };
    }
  }

  // --- N8N Workflow Services ---

  async getHistoricalContext(latitude: number, longitude: number, settings: Settings): Promise<HistoricalContextResponse> {
    return this.makeApiCall(ENDPOINTS.historicalContext, { latitude, longitude, language: settings.language, user_id: 'user_123' });
  }

  async getPredictedEvents(): Promise<PredictedEventsResponse> {
    const result = await this.makeApiCall(ENDPOINTS.predictiveEvents, null, 'GET');
    // The n8n workflow might return the result inside a 'data' object.
    if (result.data && result.data.validated_events) {
        return result.data;
    }
    return result;
  }
  
  async getRoomSuggestions(userId: string): Promise<SocialAnalysisResponse> {
      const mockActivityPayload = {
        user_id: userId,
        user_text: "I love exploring the history of Alexandria, especially the Roman Amphitheatre and the Citadel of Qaitbay. I'm also looking for the best local seafood restaurants.",
        location_history: [{ neighborhood: 'Anfoushi' }, { neighborhood: 'Roushdy' }],
        interaction_history: []
      };
      return this.makeApiCall(ENDPOINTS.userActivity, mockActivityPayload);
  }

  async getTrendingTopics(): Promise<TrendingTopicsResponse> {
    return this.makeApiCall(ENDPOINTS.trendingTopics, null, 'GET');
  }

  async getSafetyNetData(): Promise<SafetyNetResponse> {
    return this.makeApiCall(ENDPOINTS.safetyNet, null, 'GET');
  }
  
  async sendEventFeedback(eventId: string, userId: string, feedbackType: FeedbackType): Promise<{ success: boolean; queued?: boolean }> {
      const payload = {
        event_id: eventId,
        feedback_type: feedbackType === 'accurate' ? 'event_occurred' : 'event_missed',
        user_id: userId,
      };

      try {
          await this.makeApiCall(ENDPOINTS.userFeedback, payload);
          return { success: true };
      } catch (error) {
          console.warn('Failed to send feedback online, queueing...', error);
          this.queueOfflineFeedback(payload);
          return { success: false, queued: true };
      }
  }
  
  private queueOfflineFeedback(feedbackData: any) {
    try {
      const queue = JSON.parse(localStorage.getItem('feedback_queue') || '[]');
      queue.push({ ...feedbackData, queued_at: new Date().toISOString() });
      localStorage.setItem('feedback_queue', JSON.stringify(queue));
      console.log('[MyAlex Service] Feedback queued for offline submission');
    } catch (error) {
      console.error('[MyAlex Service] Failed to queue feedback:', error);
    }
  }

  async processPendingFeedback() {
    try {
      const queue = JSON.parse(localStorage.getItem('feedback_queue') || '[]');
      if (queue.length === 0) return;
      
      console.log(`[MyAlex Service] Processing ${queue.length} pending feedback items`);
      const remaining = [...queue];

      for (const feedback of queue) {
          try {
              await this.makeApiCall(ENDPOINTS.userFeedback, feedback);
              // Remove successful item from our temporary queue
              const index = remaining.findIndex(item => item.queued_at === feedback.queued_at);
              if (index > -1) remaining.splice(index, 1);
          } catch (error) {
              console.error('[MyAlex Service] Failed to process queued feedback, will retry later:', error);
          }
      }
      
      localStorage.setItem('feedback_queue', JSON.stringify(remaining));
      console.log(`[MyAlex Service] ${queue.length - remaining.length} items processed, ${remaining.length} remaining.`);
    } catch (error) {
      console.error('[MyAlex Service] Error processing feedback queue:', error);
    }
  }

  public initialize() {
    this.processPendingFeedback();
    console.log('[MyAlex Service] Initialized.');
  }
}