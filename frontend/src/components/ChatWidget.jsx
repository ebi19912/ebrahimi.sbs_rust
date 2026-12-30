import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { marked } from 'marked';
import { FiMessageSquare, FiSend, FiX } from 'react-icons/fi';
import { BiBot } from 'react-icons/bi';

export const ChatWidget = ({ t }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const submitQuery = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { role: 'user', content: trimmed, isHtml: false };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/chat', {
        message: trimmed,
        history: messages,
        is_demo: false,
        demo_name: '',
      });

      const reply = response.data.reply;
      let formattedReply = reply;
      try {
        formattedReply = marked.parse(reply).replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" ');
      } catch {
        formattedReply = reply;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: formattedReply, isHtml: true }]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages((prev) => [...prev, { role: 'assistant', content: t.chat.error, isHtml: false }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitQuery(input);
  };

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-4 end-4 sm:bottom-6 sm:end-6 z-40">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Assistant"
            className="inline-flex items-center gap-2.5 min-h-[48px] px-4 sm:px-5 rounded-full bg-zinc-950 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-950 border border-zinc-800 dark:border-zinc-200 shadow-lg hover:opacity-95 transition-all cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-teal-400 dark:bg-teal-600" />
            <FiMessageSquare className="text-base" />
            <span className="text-xs font-semibold tracking-tight">{t.chat.trigger}</span>
          </button>
        </div>
      )}

      {isOpen && (
        <>
          <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-zinc-950/40 backdrop-blur-xs z-50 sm:hidden" />

          <div
            role="region"
            aria-label="AI Assistant chat"
            className="fixed inset-x-3 bottom-3 sm:inset-auto sm:bottom-6 sm:end-6 z-50 flex justify-end pointer-events-none"
          >
            <div className="w-full sm:w-[390px] h-[82dvh] sm:h-[540px] max-h-[90dvh] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl flex flex-col overflow-hidden pointer-events-auto">
              <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-950 dark:bg-zinc-900 text-zinc-50 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center justify-center">
                    <BiBot className="text-xl" />
                  </div>
                  <div>
                    <div className="font-bold text-sm leading-tight">{t.chat.title}</div>
                    <div className="font-mono text-[10px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      {t.chat.subtitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI Assistant"
                  className="min-w-[36px] min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FiX className="text-base" />
                </button>
              </div>

              <div className="flex-1 p-4 bg-zinc-50 dark:bg-[#09090b] overflow-y-auto flex flex-col gap-3">
                {/* Dynamic localized welcome bubble */}
                <div className="flex flex-col items-start">
                  <div className="max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-200 rounded-es-sm border border-zinc-200 dark:border-zinc-800">
                    {t.chat.welcome}
                  </div>
                </div>

                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-ee-sm'
                          : 'bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-200 rounded-es-sm border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {msg.isHtml ? (
                        <div dangerouslySetInnerHTML={{ __html: msg.content }} className="prose prose-xs dark:prose-invert max-w-none" />
                      ) : (
                        <div>{msg.content}</div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-start">
                    <div className="px-3.5 py-2.5 rounded-2xl rounded-es-sm bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                )}

                {messages.length === 0 && (
                  <div className="pt-1 space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 px-1">
                      {t.chat.quickLabel}
                    </div>
                    {t.chat.quickQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => submitQuery(q)}
                        className="w-full text-start text-xs px-3 py-2.5 rounded-xl bg-white dark:bg-[#111114] hover:border-indigo-500 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSubmit} className="p-3 bg-white dark:bg-[#111114] border-t border-zinc-200 dark:border-zinc-800 flex gap-2 items-center flex-shrink-0">
                <label htmlFor="chat-input" className="visually-hidden">
                  {t.chat.placeholder}
                </label>
                <input
                  id="chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.chat.placeholder}
                  className="flex-1 bg-zinc-100 dark:bg-zinc-900 focus:bg-white dark:focus:bg-zinc-950 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 focus:border-indigo-500 outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center disabled:opacity-40 transition-colors cursor-pointer flex-shrink-0"
                >
                  <FiSend className="text-sm" />
                </button>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
};
