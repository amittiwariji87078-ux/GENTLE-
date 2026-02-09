
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import { LiveSession } from './components/LiveSession';
import { ChatSession, ChatMessage as ChatMessageType, UserProfile } from './types';
import { geminiService } from './services/geminiService';
import { AlertCircle, Cpu, User, Check, X } from 'lucide-react';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({ name: 'User' });
  const [tempName, setTempName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedSessions = localStorage.getItem('gender_ai_sessions');
    const savedProfile = localStorage.getItem('gender_ai_profile');
    
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        setSessions(parsed);
        if (parsed.length > 0) setCurrentSessionId(parsed[0].id);
      } catch (e) {}
    }
    
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setProfile(parsed);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('gender_ai_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('gender_ai_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId, isLoading]);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [],
      lastUpdated: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setError(null);
  };

  const handleSendMessage = async (text: string, image?: string) => {
    let activeId = currentSessionId;
    if (!activeId) {
      const newSession: ChatSession = { id: Date.now().toString(), title: 'New Chat', messages: [], lastUpdated: Date.now() };
      setSessions(prev => [newSession, ...prev]);
      activeId = newSession.id;
      setCurrentSessionId(activeId);
    }

    const userMessage: ChatMessageType = { id: Date.now().toString(), role: 'user', text, timestamp: Date.now(), image };
    setSessions(prev => prev.map(s => s.id === activeId ? { ...s, messages: [...s.messages, userMessage], lastUpdated: Date.now() } : s));

    setIsLoading(true);
    setError(null);

    try {
      const hist = sessions.find(s => s.id === activeId)?.messages || [];
      const response = await geminiService.sendMessage(hist, text, image);
      
      const aiMessage: ChatMessageType = { id: (Date.now() + 1).toString(), role: 'model', text: response || 'No response', timestamp: Date.now() };
      setSessions(prev => prev.map(s => s.id === activeId ? { ...s, messages: [...s.messages, aiMessage], lastUpdated: Date.now() } : s));

      const sess = sessions.find(s => s.id === activeId);
      if (sess && sess.title === 'New Chat') {
        const title = await geminiService.generateTitle(text);
        setSessions(prev => prev.map(s => s.id === activeId ? { ...s, title } : s));
      }
    } catch (err: any) {
      setError("Unable to reach Gender AI. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = () => {
    if (tempName.trim()) {
      setProfile({ ...profile, name: tempName.trim() });
      setIsProfileModalOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      <Sidebar 
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={handleNewChat}
        onDeleteSession={(id, e) => {
          e.stopPropagation();
          setSessions(prev => prev.filter(s => s.id !== id));
          if (currentSessionId === id) setCurrentSessionId(null);
        }}
      />

      <main className="flex-1 flex flex-col relative bg-slate-950">
        <header className="h-14 flex items-center justify-between px-6 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black tracking-widest text-white">GENDER AI</span>
          </div>
          
          <button 
            onClick={() => {
              setTempName(profile.name);
              setIsProfileModalOpen(true);
            }}
            className="flex items-center gap-3 px-2 py-1 hover:bg-slate-900 rounded-lg transition-colors group"
          >
            <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200">{profile.name}</span>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-slate-700 transition-colors">
              <User size={14} />
            </div>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {(!currentSession || currentSession.messages.length === 0) ? (
            <div className="h-full flex flex-col items-center justify-center p-8 max-w-xl mx-auto">
              <div className="w-16 h-16 mb-8 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
                <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-white animate-[spin_3s_linear_infinite]" />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-2">Gender AI</h2>
              <p className="text-slate-500 text-center mb-10 text-sm leading-relaxed">
                A high-performance workspace by Adi Choubey.<br/>Clean. Unlimited. Minimal.
              </p>
              <div className="w-full space-y-2">
                {["Summarize this month's trends", "Help me architect a new app", "Describe this image in detail"].map(p => (
                  <button key={p} onClick={() => handleSendMessage(p)} className="w-full p-3 text-left text-xs bg-slate-900/50 hover:bg-slate-900 border border-slate-800/50 rounded-xl text-slate-400 hover:text-white transition-all">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {currentSession.messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isLoading && (
                <div className="w-full py-8 px-4 flex gap-4 max-w-3xl mx-auto">
                  <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center"><Cpu size={16} className="text-slate-600 animate-pulse" /></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-3 w-1/4 bg-slate-900 rounded animate-pulse" />
                    <div className="h-3 w-3/4 bg-slate-900 rounded animate-pulse" />
                  </div>
                </div>
              )}
              {error && (
                <div className="max-w-3xl mx-auto px-4 my-4">
                  <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-3 flex items-center gap-2 text-red-500 text-xs">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="h-10" />
            </>
          )}
        </div>

        <ChatInput 
          onSend={handleSendMessage} 
          onVoiceClick={() => setIsVoiceMode(true)}
          isLoading={isLoading} 
        />
        
        <div className="text-[9px] text-slate-700 text-center pb-4 uppercase tracking-[0.2em] font-bold">
          Unlimited Access • Created by Adi Choubey
        </div>
      </main>

      {/* Voice Mode */}
      {isVoiceMode && <LiveSession onClose={() => setIsVoiceMode(false)} />}

      {/* Profile Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-white mb-4">Edit Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1 block">Your Name</label>
                <input 
                  type="text" 
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
                  placeholder="Enter your name..."
                />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsProfileModalOpen(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors text-sm font-medium"
                >
                  <X size={14} />
                  Cancel
                </button>
                <button 
                  onClick={saveProfile}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors text-sm font-medium"
                >
                  <Check size={14} />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
