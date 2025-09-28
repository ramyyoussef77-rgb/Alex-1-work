


import { CulturalResponse, HistoricalContextResponse } from '../types';

// This mock response simulates the exact output of your n8n workflow.
const mockN8nResponse: HistoricalContextResponse = {
  success: true,
  historical_context: "This area is steeped in Roman history. As the sun casts long shadows, imagine the bustling Serapeum temple that once stood here. The pillar before you is not actually Pompey's, but a triumphal column for the Emperor Diocletian. It's one of the largest monolithic columns ever erected.",
  location_info: {
    name: "Pompey's Pillar",
    historical_period: "Roman Period",
    description: "A Roman triumphal column in Alexandria, Egypt, the largest of its type constructed outside of the imperial capitals of Rome and Constantinople."
  },
  metadata: {
    user_language: 'en',
    time_of_day: 'afternoon',
    generated_at: new Date().toISOString(),
    coordinates: {
      latitude: 29.9,
      longitude: 31.2
    }
  },
  era_details: [
      { era: 'Ptolemaic', summary: 'Before the Romans, this site was part of the grand Serapeum complex, a temple dedicated to Serapis, which also housed a part of the Great Library of Alexandria.' },
      { era: 'Roman', summary: 'The area was dominated by the Serapeum and the Triumphal Column of Diocletian was erected around 297 AD to commemorate a military victory.' },
      { era: 'Islamic', summary: 'After the Arab conquest, the Serapeum was largely destroyed. The column remained, often being a landmark for sailors and travelers arriving in Alexandria.' },
      { era: 'Modern', summary: 'Today, the pillar stands in an archaeological park, a solitary reminder of the immense temple complex that once surrounded it, attracting tourists and scholars alike.' },
  ]
};


/**
 * This service simulates calling the n8n webhook for historical context.
 * It takes coordinates and returns a promise that resolves to a CulturalResponse,
 * which is the standard format our frontend components expect.
 * @param latitude - The user's current latitude.
 * @param longitude - The user's current longitude.
 * @returns A promise that resolves to a CulturalResponse object.
 */
export const fetchHistoricalContext = (latitude: number, longitude: number): Promise<CulturalResponse> => {
  console.log(`Fetching historical context for coords: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);

  return new Promise(resolve => {
    setTimeout(() => {
      // Transform the n8n response into the app's standard CulturalResponse format
      const transformedResponse: CulturalResponse = {
        answer: `You are near **${mockN8nResponse.location_info.name}**!\n\n${mockN8nResponse.historical_context}`,
        followUpQuestions: [
          `Tell me more about the Serapeum temple.`,
          `Why was it mistakenly called Pompey's Pillar?`,
          `What else is from the Roman Period in Alexandria?`
        ],
        eraDetails: mockN8nResponse.era_details,
      };
      resolve(transformedResponse);
    }, 1500); // Simulate network delay
  });
};