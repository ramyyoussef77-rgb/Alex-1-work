import { SocialAnalysisResponse, RoomSuggestion } from '../types';

const mockSuggestions: RoomSuggestion[] = [
  {
    type: 'interest_based',
    users: ['user_123', 'user_456'],
    topic: 'Roman History',
    compatibility_score: 0.85,
    suggested_room_name: 'Alexandria Roman History Buffs',
    reason: 'Both users show a high interest in Roman historical sites and frequently ask questions about that period.'
  },
  {
    type: 'neighborhood_bridge',
    users: ['user_123', 'user_789', 'user_abc'],
    neighborhood: 'Sporting',
    compatibility_score: 0.78,
    suggested_room_name: 'Roushdy ↔ Sporting Bridge',
    reason: 'Connects your frequent visits in Roushdy with a vibrant community in the Sporting neighborhood.'
  },
  {
    type: 'interest_based',
    users: ['user_123', 'user_xyz'],
    topic: 'Local Cuisine',
    compatibility_score: 0.92,
    suggested_room_name: 'Alexandrian Foodies',
    reason: 'You both frequent local seafood restaurants and have inquired about traditional Alexandrian dishes.'
  },
];


const mockN8nResponse: SocialAnalysisResponse = {
  success: true,
  room_suggestions: mockSuggestions,
  analysis_timestamp: new Date().toISOString(),
};

/**
 * This service simulates calling the n8n webhook for social graph analysis.
 * It takes a user ID and returns a promise that resolves to a SocialAnalysisResponse.
 * @param userId - The current user's ID.
 * @returns A promise that resolves to a SocialAnalysisResponse object.
 */
export const fetchRoomSuggestions = (userId: string): Promise<SocialAnalysisResponse> => {
  console.log(`Fetching room suggestions for user: ${userId}`);

  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockN8nResponse);
    }, 1300); // Simulate network delay
  });
};
