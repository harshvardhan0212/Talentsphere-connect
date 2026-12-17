import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AiAssistantWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi ${user?.fullName ? user.fullName.split(" ")[0] : "there"}! 👋 I'm your SkillSwap AI Assistant. Ask me anything about finding skill partners, planning what to learn, or exploring SkillSwap features!`,
      suggestedQuestions: [
        "How do I find a compatible skill partner?",
        "What skills should I learn next?",
        "Give me questions to ask a partner in our first session",
        "How can I improve my profile strength?",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (messageText) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    const userMessage = { role: "user", text: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const { data } = await api.post("/ai/chat", {
        message: textToSend,
        history: historyPayload,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          suggestedQuestions: data.suggestedQuestions,
          suggestedAction: data.suggestedAction,
        },
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I ran into an issue processing that query. Please check your connection or try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <aside aria-label="AI Assistant" className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-3 rounded-full bg-ink px-5 py-3.5 text-white shadow-soft transition duration-200 hover:scale-105 hover:bg-ink/95 active:scale-95"
          aria-label="Open AI Assistant"
        >
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-coral text-base font-black">
            ✨
          </div>
          <div className="text-left">
            <span className="block text-xs font-bold uppercase tracking-wider text-mint">
              AI Assistant
            </span>
            <span className="block text-sm font-black">Ask SkillSwap</span>
          </div>
        </button>
      )}

      {/* Chat Window Drawer */}
      {isOpen && (
        <div className="flex h-[560px] w-[380px] sm:w-[420px] flex-col overflow-hidden rounded-3xl border border-ink/15 bg-white shadow-2xl transition-all">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-ink/10 bg-ink px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-coral text-lg font-bold">
                ✨
              </div>
              <div>
                <h3 className="text-base font-black leading-tight">SkillSwap AI Assistant</h3>
                <p className="text-xs text-mint">Smart Skill Exchange Partner</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1.5 text-white/70 transition hover:bg-white/15 hover:text-white"
              aria-label="Close Assistant"
            >
              ✕
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-cream/40 text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-coral text-white font-medium"
                      : "bg-white text-ink border border-ink/10 shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Action link if provided */}
                  {msg.suggestedAction && (
                    <div className="mt-3 pt-2 border-t border-ink/10">
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          navigate(msg.suggestedAction.route);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-mint/50 px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-mint"
                      >
                        ⚡ {msg.suggestedAction.label} →
                      </button>
                    </div>
                  )}
                </div>

                {/* Suggested prompt pills */}
                {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[90%]">
                    {msg.suggestedQuestions.map((q, qIdx) => (
                      <button
                        key={qIdx}
                        type="button"
                        onClick={() => handleSend(q)}
                        className="rounded-full border border-ink/15 bg-white/90 px-3 py-1 text-xs font-semibold text-ink/80 transition hover:border-coral hover:bg-coral/10 hover:text-coral text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-2xl bg-white border border-ink/10 px-4 py-3 text-xs font-bold text-ink/60 shadow-sm max-w-[60%]">
                <span className="h-2 w-2 rounded-full bg-coral animate-ping" />
                SkillSwap AI is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="border-t border-ink/10 bg-white p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about skills, roadmaps, partners..."
                disabled={loading}
                className="flex-1 rounded-xl border border-ink/15 bg-cream/30 px-3.5 py-2.5 text-sm outline-none transition focus:border-coral focus:bg-white disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="rounded-xl bg-coral px-4 py-2.5 font-bold text-white transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
