import React, { useState, useMemo } from 'react';
import EventCard from './EventCard';
import { PredictedEvent } from '../types';
import { fetchPredictedEvents } from '../services/eventService';
import EventFilter, { ConfidenceFilter } from './EventFilter';

const EventCardSkeleton: React.FC = () => (
    <div className="bg-white/50 backdrop-blur-sm p-6 rounded-lg shadow-md border border-white/30 animate-pulse">
        <div className="flex justify-between items-start mb-3">
            <div className="h-5 bg-gray-300 rounded w-3/5"></div>
            <div className="h-5 bg-gray-300 rounded-full w-12"></div>
        </div>
        <div className="h-4 bg-gray-300 rounded w-1/2 mb-4"></div>
        <div className="h-3 bg-gray-300 rounded w-full mb-2"></div>
        <div className="h-3 bg-gray-300 rounded w-4/5"></div>
    </div>
);


const EventsView: React.FC = () => {
    const [events, setEvents] = useState<PredictedEvent[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<ConfidenceFilter>('all');

    React.useEffect(() => {
        const loadEvents = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const fetchedEvents = await fetchPredictedEvents();
                setEvents(fetchedEvents);
            } catch (err) {
                setError('Could not load predicted events. Please try again later.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        loadEvents();
    }, []);

    const filteredEvents = useMemo(() => {
        return events.filter(event => {
            if (filter === 'high') return event.confidence > 80;
            if (filter === 'medium') return event.confidence > 65 && event.confidence <= 80;
            return true; // 'all'
        }).sort((a, b) => b.confidence - a.confidence);
    }, [events, filter]);

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="text-center">
                <h2 className="text-3xl font-serif font-bold text-sea-blue">Local Pulse</h2>
                <p className="text-dark-accent/80">A forecast of predicted local happenings in Alexandria.</p>
            </div>
            
            {!isLoading && !error && <EventFilter currentFilter={filter} setFilter={setFilter} />}

            {isLoading && (
                Array.from({ length: 3 }).map((_, index) => <EventCardSkeleton key={index} />)
            )}
            {error && (
                 <div className="w-full bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            {!isLoading && !error && filteredEvents.length > 0 && filteredEvents.map(event => (
                <EventCard key={event.id} event={event} />
            ))}
            {!isLoading && !error && filteredEvents.length === 0 && (
                <div className="text-center p-8 bg-white/60 rounded-lg">
                    <p className="text-dark-accent">No events match the current filter.</p>
                </div>
            )}
        </div>
    );
};

export default EventsView;
