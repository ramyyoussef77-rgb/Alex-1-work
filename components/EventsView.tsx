
import React, { useMemo, useEffect } from 'react';
import EventCard from './EventCard';
import EventFilter, { ConfidenceFilter } from './EventFilter';
import InsightsCarousel from './InsightsCarousel';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchPulseData, selectPulse } from '../store/slices/pulseSlice';
import { useSettings } from '../hooks/useSettings';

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
    const dispatch = useAppDispatch();
    const { events, insights, loading, error, filter } = useAppSelector(selectPulse);
    const { settings } = useSettings(); // Use settings for potential future filtering

    useEffect(() => {
        dispatch(fetchPulseData());
    }, [dispatch]);

    const filteredEvents = useMemo(() => {
        return (events || []).filter(event => {
            if (filter === 'high') return event.confidence_score > 0.8;
            if (filter === 'medium') return event.confidence_score > 0.65 && event.confidence_score <= 0.8;
            return true; // 'all'
        }).sort((a, b) => new Date(a.predicted_date).getTime() - new Date(b.predicted_date).getTime());
    }, [events, filter]);

    const setFilter = (newFilter: ConfidenceFilter) => {
        // In a real app, this would dispatch an action to update the filter in the Redux store
        console.log("Filter functionality would be handled by a Redux action.", newFilter);
    };

    return (
        <div className="w-full flex flex-col gap-8">
            <div className="text-center">
                <h2 className="text-3xl font-serif font-bold text-sea-blue">Local Pulse</h2>
                <p className="text-dark-accent/80">A forecast of predicted local happenings in Alexandria.</p>
            </div>
            
            {insights && <InsightsCarousel insights={insights} />}
            
            {!loading && !error && <EventFilter currentFilter={filter} setFilter={setFilter} />}

            {loading && (
                Array.from({ length: 3 }).map((_, index) => <EventCardSkeleton key={index} />)
            )}
            {error && (
                 <div className="w-full bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            {!loading && !error && filteredEvents.length > 0 && filteredEvents.map(event => (
                <EventCard key={event.event_id} event={event} />
            ))}
            {!loading && !error && filteredEvents.length === 0 && (
                <div className="text-center p-8 bg-white/60 rounded-lg">
                    <p className="text-dark-accent">No events match the current filter.</p>
                </div>
            )}
        </div>
    );
};

export default EventsView;