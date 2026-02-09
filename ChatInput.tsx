
import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, X, Loader2, Mic } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string, image?: string) => void;
  onVoiceClick: () => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, onVoiceClick, isLoading }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((text.trim() || image) && !isLoading) {
      onSend(text.trim(), image || undefined);
      setText('');
      setImage(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  return (
    <div className="w-full bg-transparent pb-8 pt-2 px-4">
      <div className="max-w-3xl mx-auto relative">
        {image && (
          <div className="absolute bottom-full mb-4 left-0 animate-in slide-in-from-bottom-2">
            <div className="relative inline-block group">
              <img src={image} alt="Preview" className="h-20 w-auto rounded-xl border border-slate-700 shadow-2xl" />
              <button
                onClick={() => setImage(null)}
                className="absolute -top-2 -right-2 bg-slate-950 text-white p-1 rounded-full border border-slate-800 hover:bg-red-500 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-end gap-1 bg-slate-900 border border-slate-800 rounded-2xl p-2 focus-within:border-slate-700 transition-all shadow-xl shadow-black/20">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-slate-500 hover:text-slate-300 transition-colors shrink-0"
            disabled={isLoading}
          >
            <ImageIcon size={18} />
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-600 py-2.5 resize-none custom-scrollbar text-sm"
            disabled={isLoading}
          />

          <button
            onClick={onVoiceClick}
            className="p-2.5 text-slate-500 hover:text-blue-400 transition-colors shrink-0"
            disabled={isLoading}
            title="Voice Chat"
          >
            <Mic size={18} />
          </button>

          <button
            onClick={handleSend}
            disabled={(!text.trim() && !image) || isLoading}
            className={`p-2.5 rounded-xl transition-all shrink-0 ${
              (!text.trim() && !image) || isLoading
                ? 'text-slate-700'
                : 'text-white hover:text-blue-400'
            }`}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
