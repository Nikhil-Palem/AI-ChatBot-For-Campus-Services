import React, { useState, useEffect, useRef } from "react";
// import { FiSend } from "react-icons/fi";
import {
  Menu,
  Bot,
  MapPin,
  Calendar,
  Utensils,
  Search,
  MessageSquare,
  ShoppingBag,
  Send,
  AlertCircle,
} from "lucide-react";
import { FiSend } from "react-icons/fi";

// ChatMessage Component with improved styling
const ChatMessage = ({ role, content }) => {
  const isUser = role === "user";

  return (
    <div className={`flex items-start gap-3 mb-4 px-2 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0 ${isUser ? "bg-blue-600" : "bg-gray-700"
          }`}
      >
        {isUser ? <span className="text-sm font-semibold">U</span> : <Bot className="w-4 h-4" />}
      </div>
      <div
        className={`max-w-[75%] p-3 rounded-2xl ${isUser ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
          }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
};

// FeatureCard Component
const FeatureCard = ({ title, description, icon: Icon, onClick, gradient }) => {
  return (
    <button
      onClick={onClick}
      className={`p-5 rounded-xl border text-left transition-all hover:scale-105 hover:shadow-lg ${gradient ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white border-blue-700" : "bg-white hover:bg-gray-50 border-gray-200"
        }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${gradient ? "bg-white/20" : "bg-blue-100"}`}>
          <Icon className={`w-5 h-5 ${gradient ? "text-white" : "text-blue-600"}`} />
        </div>
        <div className="flex-1">
          <h3 className={`font-semibold mb-1 ${gradient ? "text-white" : "text-gray-800"}`}>{title}</h3>
          <p className={`text-sm ${gradient ? "text-blue-100" : "text-gray-600"}`}>{description}</p>
        </div>
      </div>
    </button>
  );
};

// Typing Indicator
const TypingIndicator = () => {
  return (
    <div className="flex items-start gap-3 mb-4 px-2">
      <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-white">
        <Bot className="w-4 h-4" />
      </div>
      <div className="bg-white border border-gray-200 p-4 rounded-2xl rounded-tl-sm shadow-sm">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
        </div>
      </div>
    </div>
  );
};

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showFeatures, setShowFeatures] = useState(true);
  const [currentFeature, setCurrentFeature] = useState("general");
  const scrollRef = useRef(null);

  const supabaseUrl = "https://tpuyvlxxxifktbxzgmez.supabase.co";
  const supabaseKey =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwdXl2bHh4eGlma3RieHpnbWV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyOTQ5MTMsImV4cCI6MjA3Njg3MDkxM30.hM9IKMDunmb4hL8sQWCxYZKr8AzDLsikDHicTibLJkI";
  const userId = 1;

  const features = [
    { title: "Ask Anything", description: "All-in-one chat for attendance, navigation, canteen, lost & found, and more", icon: MessageSquare, feature: "general", gradient: true },
    { title: "Campus Navigation", description: "Find your way to any block, room, or facility on campus", icon: MapPin, feature: "navigation" },
    { title: "Study Planner", description: "Create custom study schedules for your exams", icon: Calendar, feature: "studyPlanner" },
    { title: "Canteen Menu", description: "Check today's menu and meal timings", icon: Utensils, feature: "canteen" },
    { title: "Lost & Found", description: "Report or search for lost items", icon: Search, feature: "lostFound" },
    { title: "Book Exchange", description: "Buy, sell, or exchange textbooks and notes", icon: ShoppingBag, feature: "marketplace" },
    { title: "File Complaint", description: "Report campus issues and track resolution", icon: AlertCircle, feature: "complaint" },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  const handleFeatureClick = (feature) => {
    setCurrentFeature(feature);
    setShowFeatures(false);
    const featureName = features.find((f) => f.feature === feature)?.title || "chat";
    setMessages([{ role: "assistant", content: `Hello! I'm here to help you with ${featureName}. What would you like to know?` }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setShowFeatures(false);

    const messagesToSend = [...messages, userMessage];

    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({
          messages: messagesToSend,
          feature: currentFeature,
          userId,
        }),
      });

      if (!response.ok) {
        let text = await response.text().catch(() => "");
        throw new Error(`Bad response: ${response.status} ${text}`);
      }

      if (response.body && typeof response.body.getReader === "function") {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let done = false;
        let assistantContent = "";
        let buffer = "";
        let createdAssistant = false;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            buffer += decoder.decode(value, { stream: true });

            let idx;
            while ((idx = buffer.indexOf("\n")) !== -1) {
              let line = buffer.slice(0, idx);
              buffer = buffer.slice(idx + 1);
              line = line.trim();
              // ignore empty and metadata lines starting with ":" (OPENROUTER metadata)
              if (!line || line.startsWith(":")) continue;
              if (line.startsWith("data:")) {
                const jsonStr = line.slice(5).trim();
                if (jsonStr === "[DONE]") {
                  done = true;
                  break;
                }
                try {
                  const parsed = JSON.parse(jsonStr);
                  const chunk =
                    parsed.choices?.[0]?.delta?.content ??
                    parsed.reply ??
                    parsed.content ??
                    parsed.text;
                  if (chunk) {
                    assistantContent += chunk;
                    if (!createdAssistant) {
                      setMessages((prev) => [...prev, { role: "assistant", content: assistantContent }]);
                      createdAssistant = true;
                    } else {
                      setMessages((prev) => {
                        const copy = [...prev];
                        for (let i = copy.length - 1; i >= 0; i--) {
                          if (copy[i].role === "assistant") {
                            copy[i] = { ...copy[i], content: assistantContent };
                            break;
                          }
                        }
                        return copy;
                      });
                    }
                  }
                } catch (e) {
                  // ignore parse errors for partial chunks
                }
              } else {
                // plain text chunk
                const chunk = line;
                assistantContent += (assistantContent ? "\n" : "") + chunk;
                if (!createdAssistant) {
                  setMessages((prev) => [...prev, { role: "assistant", content: assistantContent }]);
                  createdAssistant = true;
                } else {
                  setMessages((prev) => {
                    const copy = [...prev];
                    for (let i = copy.length - 1; i >= 0; i--) {
                      if (copy[i].role === "assistant") {
                        copy[i] = { ...copy[i], content: assistantContent };
                        break;
                      }
                    }
                    return copy;
                  });
                }
              }
            }
          }
        }

        // flush remaining buffer (ignore metadata starting with ':')
        if (buffer.trim() && !buffer.trim().startsWith(":")) {
          const b = buffer.trim();
          assistantContent += (assistantContent ? "\n" : "") + b;
          if (!createdAssistant) {
            setMessages((prev) => [...prev, { role: "assistant", content: assistantContent }]);
          } else {
            setMessages((prev) => {
              const copy = [...prev];
              for (let i = copy.length - 1; i >= 0; i--) {
                if (copy[i].role === "assistant") {
                  copy[i] = { ...copy[i], content: assistantContent };
                  break;
                }
              }
              return copy;
            });
          }
        }
      } else {
        const data = await response.json().catch(() => null);
        const reply = (data && (data.reply || data.content || data.text)) || "Sorry, no reply.";
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      }
    } catch (error) {
      console.error("Error communicating with backend:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Server error. Please check your backend connection." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const lastMsg = messages[messages.length - 1];
  const showTyping = isLoading && (!lastMsg || lastMsg.role === "user" || (lastMsg.role === "assistant" && !lastMsg.content));

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-3 flex justify-between items-center max-w-6xl mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-blue-700">CampusBot</h1>
              <p className="text-xs text-gray-500">Your AI Campus Assistant</p>
            </div>
          </div>
          {!showFeatures && (
            <button
              onClick={() => {
                setShowFeatures(true);
                setCurrentFeature("general");
                setMessages([]);
              }}
              className="flex items-center px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Menu className="w-4 h-4 mr-1.5" />
              <span className="text-sm font-medium">Features</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl mx-auto px-4 py-6 flex flex-col overflow-hidden">
        {showFeatures ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <h2 className="text-3xl font-bold text-blue-700 mb-2">Welcome to CampusBot</h2>
            <p className="text-gray-600 mb-8">Your intelligent assistant for all campus needs</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
              {features.map((feature, i) => (
                <FeatureCard key={i} {...feature} onClick={() => handleFeatureClick(feature.feature)} />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Chat Messages - Hidden scrollbar */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto pr-2 mb-4 scrollbar-hide" style={{ maxHeight: "calc(100vh - 220px)" }}>
              {messages.map((msg, idx) => (
                <ChatMessage key={idx} role={msg.role} content={msg.content} />
              ))}

              {showTyping && <TypingIndicator />}
            </div>

            {/* Improved Input Field */}
            <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-lg transition-all focus-within:border-blue-500 focus-within:shadow-xl">
              <div className="flex items-end gap-2 p-3">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 p-3 focus:outline-none resize-none min-h-[44px] max-h-32 text-gray-800 placeholder-gray-400 bg-white rounded-md"
                  style={{ scrollbarWidth: "thin" }}
                  disabled={isLoading}
                  rows={1}
                />
                // ...existing code...
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={isLoading || !input.trim()}
                  className="flex items-center justify-center w-30 h-30 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 shadow-md"
                >
                  <FiSend className="w-50 h-50 text-white" />
                  {/* <Send className="w-5 h-5" /> */}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatPage;