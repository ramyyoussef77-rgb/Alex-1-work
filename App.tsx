
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import EventsView from './components/EventsView';
import CommunityView from './components/CommunityView';
import BottomNav from './components/BottomNav';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';
import SafetyNetView from './components/SafetyNetView';
import CompassView from './components/CompassView';
import { RoomSuggestion } from './types';
import { useSettings } from './hooks/useSettings';

type View = 'compass' | 'pulse' | 'community' | 'settings' | 'safety';

const App: React.FC = () => {
  const [view, setView] = useState<View>('compass');
  const [selectedRoom, setSelectedRoom] = useState<RoomSuggestion | null>(null);
  const { settings, setSettings } = useSettings();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleJoinRoom = (room: RoomSuggestion) => {
    setSelectedRoom(room);
  };

  const handleLeaveRoom = () => {
    setSelectedRoom(null);
  };

  const renderContent = () => {
    switch (view) {
      case 'compass':
        return <CompassView settings={settings} />;
      case 'pulse':
        return <EventsView />;
      case 'community':
        return <CommunityView onJoinRoom={handleJoinRoom} />;
      case 'safety':
        return <SafetyNetView />;
      case 'settings':
        return <SettingsView settings={settings} setSettings={setSettings} />;
      default:
        return <CompassView settings={settings} />;
    }
  };

  return (
    <div className="min-h-screen bg-sand-beige font-sans flex flex-col">
      <Header isOnline={isOnline} />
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