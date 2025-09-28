import { TrendingTopicsResponse, DiscussionStarter } from '../types';

const mockDiscussionStarters: DiscussionStarter[] = [
  {
    topic: 'New Beachfront Cafes',
    starter_question: 'What are your thoughts on the new cafes opening along the Corniche? Have you found a new favorite spot?',
    context: 'Recent social media posts show a lot of excitement and debate about the new developments on the Alexandria waterfront.'
  },
  {
    topic: 'Bibliotheca Alexandrina Events',
    starter_question: 'The Bibliotheca has announced its summer program. Which events or exhibitions are you most looking forward to?',
    context: 'The library\'s official page just released their new schedule, sparking conversations in cultural groups.'
  },
  {
    topic: 'Traffic in Downtown',
    starter_question: 'With the recent street changes, how has your commute through downtown been affected? Any tips for avoiding the worst of it?',
    context: 'A perennial topic of discussion, with renewed intensity after the latest traffic pattern adjustments.'
  }
];

const mockN8nResponse: TrendingTopicsResponse = {
  success: true,
  discussion_starters: mockDiscussionStarters,
  analysis_timestamp: new Date().toISOString(),
};

/**
 * This service simulates calling an n8n webhook for trending topics.
 * @returns A promise that resolves to a TrendingTopicsResponse object.
 */
export const fetchTrendingTopics = (): Promise<TrendingTopicsResponse> => {
  console.log('Fetching trending topics...');

  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockN8nResponse);
    }, 900); // Simulate network delay
  });
};
