
import React, { useEffect } from 'react';
import RoomSuggestionCard from './RoomSuggestionCard';
import DiscussionStarterCard from './DiscussionStarterCard';
import { RoomSuggestion } from '../types';
import TrendingIcon from './icons/TrendingIcon';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchCommunityData, selectCommunity } from '../store/slices/communitySlice';

interface CommunityViewProps {
  onJoinRoom: (room: RoomSuggestion) => void;
}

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

const CommunityView: React.FC<CommunityViewProps> = ({ onJoinRoom }) => {
    const dispatch = useAppDispatch();
    const { suggestions, topics, loading, error } = useAppSelector(selectCommunity);

    useEffect(() => {
        dispatch(fetchCommunityData('user_123'));
    }, [dispatch]);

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
                {loading && (
                    Array.from({ length: 3 }).map((_, index) => <TopicSkeleton key={index} />)
                )}
                {!loading && !error && topics.length > 0 && topics.map((starter) => (
                    <DiscussionStarterCard key={starter.topic} starter={starter} />
                ))}
                 {!loading && !error && topics.length === 0 && !loading && (
                    <div className="text-center p-4 bg-white/60 rounded-lg text-sm">
                        <p className="text-dark-accent">No trending topics right now.</p>
                    </div>
                )}
            </div>

            {/* Room Suggestions Section */}
            <div className="flex flex-col gap-4">
                <h3 className="text-2xl font-serif font-bold text-sea-blue">Suggested Rooms</h3>
                {loading && (
                    Array.from({ length: 3 }).map((_, index) => <RoomCardSkeleton key={index} />)
                )}
                {!loading && !error && suggestions.length > 0 && suggestions.map(suggestion => (
                    <RoomSuggestionCard 
                        key={suggestion.suggested_room_name} 
                        suggestion={suggestion} 
                        onJoinRoom={onJoinRoom}
                    />
                ))}
                {!loading && !error && suggestions.length === 0 && (
                    <div className="text-center p-8 bg-white/60 rounded-lg">
                        <p className="text-dark-accent">No community suggestions available right now. Check back later!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommunityView;