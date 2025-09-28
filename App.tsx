


import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import QueryForm from './components/QueryForm';
import ResponseCard from './components/ResponseCard';
import Footer from './components/Footer';
import EventsView from './components/EventsView';
import CommunityView from './components/CommunityView';
import BottomNav from './components/BottomNav';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';
import { UserType, CulturalResponse, RoomSuggestion } from './types';
import { generateCulturalResponse } from './services/geminiService';
import { fetchHistoricalContext } from './services/historicalContextService';
import { useSettings } from './hooks/useSettings';

type View = 'compass' | 'pulse' | 'community' | 'settings';

const App: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [userType, setUserType] = useState<UserType>(UserType.Tourist);
  const [response, setResponse] = useState<CulturalResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);
  const [view, setView] = useState<View>('compass');
  const [selectedRoom, setSelectedRoom] = useState<RoomSuggestion | null>(null);
  const { settings, setSettings } = useSettings();

  const handleSubmit = useCallback(async (currentQuery: string) => {
    if (!currentQuery.trim()) return;

    setIsLoading(true);
    setError(null);
    setResponse(null);
    setIsFromCache(false);
    // Also update the query in the text area for context
    setQuery(currentQuery); 

    const cacheKey = `alex-compass-cache-v3::${userType}::${JSON.stringify(settings)}::${currentQuery.trim().toLowerCase()}`;

    try {
      const result = await generateCulturalResponse(currentQuery, userType, settings);
      if (result.answer.toLowerCase().startsWith('error:')) {
        setError(result.answer);
        setResponse(null);
      } else {
        setResponse(result);
        localStorage.setItem(cacheKey, JSON.stringify(result));
      }
    } catch (e) {
      console.warn("API call failed, checking cache...", e);
      const cachedResponse = localStorage.getItem(cacheKey);
      if (cachedResponse) {
          setResponse(JSON.parse(cachedResponse));
          setIsFromCache(true);
      } else {
          setError("You appear to be offline, and no saved answer was found for this question.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [userType, settings]);

  const handleFormSubmit = useCallback(() => {
    handleSubmit(query);
  }, [query, handleSubmit]);
  
  const handleFollowUpSubmit = useCallback((followUpQuery: string) => {
      handleSubmit(followUpQuery);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [handleSubmit]);

  const handleDiscoverNearby = useCallback(async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);
    setIsFromCache(false);
    setQuery("Discovering what's nearby...");

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000
        });
      });
      
      const { latitude, longitude } = position.coords;
      const result = await fetchHistoricalContext(latitude, longitude);
      
      setResponse(result);
      setQuery(`About my location: Near ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (err) {
      console.error("Error in handleDiscoverNearby:", err);
      let specificError = "Could not retrieve information for your location. Please try again.";
      if (err && typeof err === 'object' && 'code' in err) {
        const code = (err as { code: number }).code;
        if (code === 1) { // PERMISSION_DENIED
          specificError = "Location permission denied. Please enable it in your browser settings to use this feature.";
        } else {
          specificError = "Could not get your location. Please ensure you have granted permission and have a stable signal.";
        }
      }
      setError(specificError);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleJoinRoom = (room: RoomSuggestion) => {
    setSelectedRoom(room);
  };
  
  const handleLeaveRoom = () => {
    setSelectedRoom(null);
  };
  
  const renderContent = () => {
    switch(view) {
      case 'compass':
        return (
          <>
            <QueryForm
              query={query}
              setQuery={setQuery}
              userType={userType}
              setUserType={setUserType}
              onSubmit={handleFormSubmit}
              onDiscoverNearby={handleDiscoverNearby}
              isLoading={isLoading}
            />
            <ResponseCard 
              response={response} 
              isLoading={isLoading} 
              error={error} 
              isFromCache={isFromCache}
              onFollowUpClick={handleFollowUpSubmit}
             />
          </>
        );
      case 'pulse':
        return <EventsView />;
      case 'community':
        return <CommunityView onJoinRoom={handleJoinRoom} />;
      case 'settings':
        return <SettingsView settings={settings} setSettings={setSettings} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-sand-beige font-sans flex flex-col">
      <Header />
      <main className="container mx-auto p-4 md:p-8 flex-grow pb-24">
        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          {renderContent()}
          <Footer />
        </div>
      </main>
      {selectedRoom ? (
         <ChatView room={selectedRoom} onLeave={handleLeaveRoom} />
      ) : (
        <BottomNav currentView={view} setView={setView} />
      )}
    </div>
  );
};

export default App;