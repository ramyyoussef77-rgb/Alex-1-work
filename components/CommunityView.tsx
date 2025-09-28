
import React, { useState, useEffect } from 'react';
import RoomSuggestionCard from './RoomSuggestionCard';
import DiscussionStarterCard from './DiscussionStarterCard';
import { RoomSuggestion, DiscussionStarter } from '../types';
import { fetchRoomSuggestions } from '../services/socialGraphService';
import { fetchTrendingTopics } from '../services/trendingTopicsService';
import TrendingIcon from './icons/TrendingIcon';

const RoomCardSkeleton: React.FC = () => (
    <div className="bg-white/50 backdrop-blur-sm p-6 rounded-lg shadow-md border-l-4 border-gray-300 animate-pulse">
        <div className="flex justify-between items-start mb-3">
            <div className="h-5 bg-gray-300 rounded w-3/5"></div>
            <div className="h-5 bg-gray-300 rounded w-20"></div>
        </div>
        <div className="h-4 bg-gray-300 rounded-full w-28 mb-4"></div>
        <div className="h-3 bg-gray-300 rounded w-full mb-2"></div>
        <div className="h-3 bg-gray-300 rounded w-4/5 mb-4"></div>
        <div className="h-10 bg-gray-300 rounded-lg w-full"></div>
    </div>
);

const TopicSkeleton: React.FC = () => (
    <div className="bg-white/50 backdrop-blur-sm p-4 rounded-lg shadow-md border border-white/30 animate-pulse">
        <div className="h-2.5 bg-gray-300 rounded-full w-24 mb-2"></div>
        <div className="h-4 bg-gray-300 rounded w-full"></div>
    </div>
)

interface CommunityViewProps {
  onJoinRoom: (room: RoomSuggestion) => void;
}

const CommunityView: React.FC<CommunityViewProps> = ({ onJoinRoom }) => {
    const [suggestions, setSuggestions] = useState<RoomSuggestion[]>([]);
    const [topics, setTopics] = useState<DiscussionStarter[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadCommunityData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // Fetch both room suggestions and trending topics in parallel
                const [suggestionsResponse, topicsResponse] = await Promise.all([
                    fetchRoomSuggestions('user_123'),
                    fetchTrendingTopics()
                ]);

                setSuggestions(suggestionsResponse.room_suggestions);
                setTopics(topicsResponse.discussion_starters);

            } catch (err) {
                setError('Could not load community data. Please try again later.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        loadCommunityData();
    }, []);

    return (
        <div className="w-full flex flex-col gap-8">
            <div className="text-center">
                <h2 className="text-3xl font-serif font-bold text-sea-blue">Community Hub</h2>
                <p className="text-dark-accent/80">Connect with others and join the local conversation.</p>
            </div>

            {error && (
                 <div className="w-full bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
                    <p className="font-bold">Error</p>
                    <p>{error}</p>
                </div>
            )}
            
            {/* What's Buzzing in Alex? Section */}
            <div className="flex flex-col gap-4">
                 <h3 className="text-2xl font-serif font-bold text-sea-blue flex items-center gap-2">
                    <TrendingIcon className="w-6 h-6" />
                    What's Buzzing in Alex?
                </h3>
                {isLoading && (
                    Array.from({ length: 3 }).map((_, index) => <TopicSkeleton key={index} />)
                )}
                {!isLoading && !error && topics.map((starter) => (
                    <DiscussionStarterCard key={starter.topic} starter={starter} />
                ))}
            </div>

            {/* Room Suggestions Section */}
            <div className="flex flex-col gap-4">
                <h3 className="text-2xl font-serif font-bold text-sea-blue">Suggested Rooms</h3>
                {isLoading && (
                    Array.from({ length: 3 }).map((_, index) => <RoomCardSkeleton key={index} />)
                )}
                {!isLoading && !error && suggestions.map(suggestion => (
                    <RoomSuggestionCard 
                        key={suggestion.suggested_room_name} 
                        suggestion={suggestion} 
                        onJoinRoom={onJoinRoom}
                    />
                ))}
                {!isLoading && !error && suggestions.length === 0 && (
                    <div className="text-center p-8 bg-white/60 rounded-lg">
                        <p className="text-dark-accent">No community suggestions available right now. Check back later!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommunityView;
