
import React from 'react';
import { RoomSuggestion } from '../types';
import BackIcon from './icons/BackIcon';

interface ChatViewProps {
  room: RoomSuggestion;
  onLeave: () => void;
}

// Mock messages for simulation
const mockMessages = [
  { id: 1, user: 'Ahmed', text: 'Welcome! Glad you could join the conversation about Roman History in Alex.' },
  { id: 2, user: 'Fatima', text: 'Has anyone visited the Roman Amphitheatre recently? I heard they uncovered new mosaics.' },
  { id: 3, user: 'Youssef', text: 'I was there last week! They are stunning. The details are incredible.' },
];

const ChatView: React.FC<ChatViewProps> = ({ room, onLeave }) => {
  const [messages, setMessages] = React.useState(mockMessages);
  const [newMessage, setNewMessage] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    // A small timeout to allow the slide-in animation to finish before scrolling
    setTimeout(scrollToBottom, 300);
  }, []);
  
  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      setMessages([...messages, { id: Date.now(), user: 'You', text: newMessage.trim() }]);
      setNewMessage('');
    }
  };

  return (
    <div className="fixed inset-0 bg-sand-beige z-50 flex flex-col animate-slide-in-up">
      {/* Header */}
      <header className="bg-sea-blue text-sand-beige p-4 flex items-center justify-between shadow-lg flex-shrink-0">
        <button onClick={onLeave} className="p-2 rounded-full hover:bg-white/20 transition-colors" aria-label="Leave chat room">
          <BackIcon className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold font-serif">{room.suggested_room_name}</h2>
          <p className="text-xs text-light-blue">A vibrant community discussion</p>
        </div>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      {/* Messages Area */}
      <main className="flex-grow p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${msg.user === 'You' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs md:max-w-md p-3 rounded-2xl shadow ${
                  msg.user === 'You'
                    ? 'bg-highlight text-white rounded-br-none'
                    : 'bg-white text-dark-accent rounded-bl-none'
                }`}
              >
                {msg.user !== 'You' && <p className="text-xs font-bold text-sea-blue mb-1">{msg.user}</p>}
                <p className="leading-snug">{msg.text}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Message Input */}
      <footer className="bg-white p-4 border-t border-light-blue flex-shrink-0">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="w-full p-3 border-2 border-light-blue rounded-full focus:ring-2 focus:ring-highlight focus:border-highlight transition duration-200 text-dark-accent"
            aria-label="Chat message input"
          />
          <button
            type="submit"
            className="bg-highlight text-white p-3 rounded-full hover:bg-sea-blue transition-colors duration-300 disabled:bg-gray-400"
            disabled={!newMessage.trim()}
            aria-label="Send message"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
      </footer>
      <style>{`
        @keyframes slide-in-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-in-up {
          animation: slide-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ChatView;
