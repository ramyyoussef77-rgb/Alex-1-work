import { PredictedEvent } from '../types';

const mockEvents: PredictedEvent[] = [
  {
    id: '1',
    title: 'Likely Poetry Reading',
    date: 'Next Tuesday Evening',
    location: 'Bibliotheca Alexandrina',
    description: 'Based on recurring event patterns from the last 3 years and recent social media activity from local literary groups.',
    confidence: 85,
  },
  {
    id: '2',
    title: 'Probable Weekend Art Market',
    date: 'This coming Saturday',
    location: 'Near Citadel of Qaitbay',
    description: 'Weather forecast is clear and multiple local artist pages have hinted at a weekend gathering. This is a common location for such events.',
    confidence: 75,
  },
    {
    id: '3',
    title: 'Potential Corniche Festival',
    date: 'In the next 10 days',
    location: 'Alexandria Corniche',
    description: 'Increased logistics traffic and a pending permit application suggest a large public event is being planned for the waterfront.',
    confidence: 60,
  },
];


export const fetchPredictedEvents = (): Promise<PredictedEvent[]> => {
  console.log('Fetching mock predicted events...');
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockEvents);
    }, 1200); // Simulate network delay
  });
};
