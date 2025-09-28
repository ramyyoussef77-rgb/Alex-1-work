
import React, { useState } from 'react';
import { PredictedEvent, FeedbackType } from '../types';
import CalendarIcon from './icons/CalendarIcon';
import ThumbsUpIcon from './icons/ThumbsUpIcon';
import ThumbsDownIcon from './icons/ThumbsDownIcon';
import { sendEventFeedback } from '../services/feedbackService';


interface EventCardProps {
  event: PredictedEvent;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const [feedbackSent, setFeedbackSent] = useState<FeedbackType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const confidenceColor =
    event.confidence > 80
      ? 'bg-green-500'
      : event.confidence > 65
      ? 'bg-yellow-500'
      : 'bg-orange-500';

  const handleFeedback = async (type: FeedbackType) => {
    if (feedbackSent || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await sendEventFeedback(event.id, type);
      setFeedbackSent(type);
    } catch (error) {
      console.error("Failed to send feedback", error);
      // Optionally, show an error to the user
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="bg-white/80 backdrop-blur-md p-6 rounded-lg shadow-lg border border-white/40 transform hover:-translate-y-1 transition-transform duration-300">
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold font-serif text-sea-blue mb-2 pr-2">{event.title}</h3>
        <div
          className={`flex-shrink-0 text-xs font-bold text-white px-3 py-1 rounded-full ${confidenceColor}`}
          title={`Prediction Confidence: ${event.confidence}%`}
          aria-label={`Prediction Confidence: ${event.confidence}%`}
        >
          {event.confidence}%
        </div>
      </div>
      <div className="flex items-center text-dark-accent/80 space-x-2 mb-3">
        <CalendarIcon className="w-4 h-4" />
        <span className="font-semibold">{event.date}</span>
        <span className="text-dark-accent/60">|</span>
        <span className="italic">{event.location}</span>
      </div>
      <p className="text-dark-accent leading-relaxed text-sm mb-4">{event.description}</p>
      
      {/* Feedback Section */}
      <div className="mt-4 pt-4 border-t border-light-blue">
        {feedbackSent ? (
          <div className="text-center font-semibold text-green-700">
            Thanks for your feedback!
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-dark-accent/80">Was this prediction helpful?</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleFeedback('accurate')}
                disabled={isSubmitting}
                className="p-2 rounded-full bg-green-100 hover:bg-green-200 text-green-700 transition-colors disabled:opacity-50"
                aria-label="Mark prediction as accurate"
              >
                <ThumbsUpIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleFeedback('inaccurate')}
                disabled={isSubmitting}
                className="p-2 rounded-full bg-red-100 hover:bg-red-200 text-red-700 transition-colors disabled:opacity-50"
                aria-label="Mark prediction as inaccurate"
              >
                <ThumbsDownIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
