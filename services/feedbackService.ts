
import { FeedbackType } from '../types';

/**
 * Simulates sending feedback about a predicted event to the backend.
 * In a real application, this would make a POST request to the n8n webhook.
 * @param eventId The ID of the event being reviewed.
 * @param feedbackType The type of feedback ('accurate' or 'inaccurate').
 * @returns A promise that resolves when the feedback is successfully "sent".
 */
export const sendEventFeedback = (eventId: string, feedbackType: FeedbackType): Promise<{ success: true }> => {
  console.log(`Sending feedback for event ${eventId}: ${feedbackType}`);
  
  // Simulate network request to n8n webhook
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate a successful API call
      if (Math.random() > 0.05) { // 95% success rate
        console.log('Feedback sent successfully.');
        resolve({ success: true });
      } else {
        console.error('Failed to send feedback.');
        reject(new Error('Simulated network error'));
      }
    }, 500); // Simulate network delay
  });
};
