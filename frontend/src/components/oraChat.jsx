import React, { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { generateLLMResponse, generateLLMResponseCohere } from "../utils/chatUtils/chatapi.js";
import { formatResponse } from "../utils/chatUtils/chatFormater.jsx";
import {
  saveChat,
  getChats,
  getAllSessions,
} from "../utils/chatUtils/chatapi.js";

import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { ArrowUp, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";

function OraChat() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const userId = "guest";
  const [sessionId, setSessionId] = useState(
    localStorage.getItem("ora_session_id") || uuidv4()
  );
  const chatContainerRef = useRef(null);
 const [isCollapsed, setIsCollapsed] = useState(false);
 const navigate = useNavigate();
  // 🧭 Load current session chats
  useEffect(() => {
    (async () => {
      try {
        const data = await getChats(userId, sessionId);
        if (Array.isArray(data)) {
          const msgs = data.flatMap((msg) => [
            { role: "user", text: msg.message || msg.question || "" },
            { role: "bot", text: msg.response || msg.answer || "" },
          ]);
          setMessages(msgs);
        } else {
          setMessages([]);
        }
      } catch (err) {
        console.error("❌ Failed to load chats:", err);
      }
    })();
  }, [sessionId]);

  // 🧭 Auto-scroll on new message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // 🗂️ Load all sessions
  useEffect(() => {
    (async () => {
      const allSessions = await getAllSessions(userId);
      setSessions(allSessions);
    })();
  }, []);

  // 🧭 Select a session
  const handleSessionSelect = (id) => {
    setSessionId(id);
    localStorage.setItem("ora_session_id", id);

    const selected = sessions.find((s) => s.session_id === id);
    if (selected?.chat_history) {
      const msgs = selected.chat_history.flatMap((m) => [
        { role: "user", text: m.message || m.question || "" },
        { role: "bot", text: m.response || m.answer || "" },
      ]);
      setMessages(msgs);
    } else {
      setMessages([]);
    }
  };

  // 🆕 New session
  const handleNewSession = () => {
    const newSession = uuidv4();
    setSessionId(newSession);
    localStorage.setItem("ora_session_id", newSession);
    setMessages([]);
    console.log("🆕 Started new session:", newSession);
  };

  // 🧹 End + start fresh session
  const handleClear = async () => {
    try {
      const allSessions = await getAllSessions(userId);
      setSessions(allSessions);
      const newSession = uuidv4();
      setSessionId(newSession);
      localStorage.setItem("ora_session_id", newSession);
      setMessages([]);
      console.log("✅ Session ended, new session started:", newSession);
    } catch (err) {
      console.error("❌ Failed to end session:", err);
    }
  };

  // 💬 Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const startTime = Date.now();
    setLoading(true);

    const userMessage = { role: "user", text: prompt.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setPrompt("");

    try {
      const contextWindow = 5;
      const contextMessages = newMessages.slice(-contextWindow * 2);
      const contextString = contextMessages
        .map((m) => `${m.role.toUpperCase()}: ${m.text}`)
        .join("\n");

      const fullPrompt = `
You are Nova, a friendly and expressive AI assistant who is also an expert coder and explainer.

Guidelines:
- Maintain a warm, human tone with natural emotion.
- Use suitable emojis (😊, 💡, 🚀, 🤔, 🎯, 🧩) to add life, but keep responses professional when explaining code.
- When answering coding or technical questions:
  • Provide clear, well-commented examples.
  • Explain reasoning step-by-step.
  • Use best practices and mention edge cases if relevant.
- When chatting casually, keep it concise, warm, and engaging.
- Maintain continuity using the previous conversation context.

Here’s the previous context:
${contextString}

Now the user says: ${prompt.trim()}

Respond naturally, emotionally, and intelligently, adapting your tone based on whether it’s technical or conversational.
`;

      const llmResponse = await generateLLMResponseCohere(fullPrompt);
      const endTime = Date.now();
      setResponseTime(endTime - startTime);

      const botMessage = { role: "bot", text: llmResponse };
      const updatedMessages = [...newMessages, botMessage];
      setMessages(updatedMessages);

      await saveChat(userId, sessionId, prompt.trim(), llmResponse);
    } catch (err) {
      console.error("Error:", err);
      const errorMessage = { role: "bot", text: "⚠️ Failed to get response." };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (id) => {
  const confirmDelete = window.confirm("🗑️ Are you sure you want to delete this chat session?");
  if (!confirmDelete) return;

  try {
    const res = await fetch("http://localhost:5000/api/chat/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: userId, session_id: id }),
    });

    const data = await res.json();

    if (res.ok && data.success) {
      alert("✅ Chat session deleted successfully!");
      setSessions((prev) => prev.filter((s) => s.session_id !== id));
    } else {
      alert(`❌ ${data.message}`);
    }
  } catch (err) {
    console.error("❌ Error deleting session:", err);
    alert("❌ Failed to delete session. Please try again.");
  }
};




  return (
  <div className="text-slate-200 bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-2xl w-full flex h-[calc(100vh-80px)] overflow-hidden shadow-2xl mb-2">
    {/* Sidebar */}
    <div className="w-56 h-full bg-slate-950/80 border-r border-slate-800/80 text-white p-4 flex flex-col shadow-lg">
      <div className="mb-4">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex justify-between items-center bg-slate-900 border border-slate-800 hover:bg-slate-800 p-2 rounded-md transition"
      >
        {/* Menu icon + title together */}
        <div className="flex items-center gap-2">
          <Menu size={18} className="text-slate-300" />
          <span className="text-sm font-semibold text-slate-200">NexusAI</span>
        </div>

        {/* Chevron toggle icon */}
        {isCollapsed ? (
          <ChevronDown size={18} className="text-slate-400" />
        ) : (
          <ChevronRight size={18} className="text-slate-400" />
        )}
      </button>

      {/* Collapsible options */}
      {isCollapsed && (
        <div className="mt-2 flex flex-col space-y-1 pl-2 animate-fade-in">
          <button
            onClick={() => { localStorage.setItem("active_dashboard_tab", "local"); navigate("/local"); }}
            className="text-left text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800/40 p-2 rounded-md text-slate-300"
          >
            NexusAI
          </button>
          <button
            onClick={() => { localStorage.setItem("active_dashboard_tab", "ragChat"); navigate("/local"); }}
            className="text-left text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800/40 p-2 rounded-md text-slate-300"
          >
            Nexus RAG
          </button>
          <button
            onClick={() => { localStorage.setItem("active_dashboard_tab", "kb"); navigate("/local"); }}
            className="text-left text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800/40 p-2 rounded-md text-slate-300"
          >
            Knowledge Base
          </button>
          <button
                onClick={() => { localStorage.setItem("active_dashboard_tab", "askkb"); navigate("/local"); }}
                className="text-left text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800/40 p-2 rounded-md text-slate-300"
              >
                Ask KB
              </button>
              <button
                onClick={() => navigate("/mcp")}
                className="text-left text-sm bg-slate-900 hover:bg-slate-800 border border-slate-800/40 p-2 rounded-md text-slate-300"
              >
                MCP
              </button>
        </div>
      )}
    </div>

      <h2 className="text-xs mb-4 text-center pb-2 border-b border-slate-800 text-slate-400 tracking-wider font-semibold uppercase">
        💬 Chats History
      </h2>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
  {sessions.length === 0 ? (
    <p className="text-slate-500 text-sm text-center">No sessions yet</p>
  ) : (
    sessions.map((s, idx) => (
      <div
        key={s.session_id}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors border ${
          s.session_id === sessionId
            ? "bg-teal-500/20 border-teal-500/50 text-teal-300"
            : "bg-slate-900/60 border-slate-800/60 hover:bg-slate-800/60 text-slate-300"
        }`}
      >
        {/* Session details */}
        <button
          onClick={() => handleSessionSelect(s.session_id)}
          className="flex flex-col flex-1 text-left overflow-hidden"
        >
          <span className="font-semibold text-xs text-slate-200">Session {idx + 1}</span>
          <span className="text-slate-400 text-[10px] truncate w-full">
            {s.last_message
              ? s.last_message.slice(0, 15) + (s.last_message.length > 15 ? "..." : "")
              : "No messages yet"}
          </span>
        </button>

        {/* 🗑️ Delete button */}
        <button
          onClick={(e) => {
            e.stopPropagation(); // prevent triggering session select
            handleDeleteSession(s.session_id);
          }}
          className="ml-2 text-red-400 hover:text-red-500 transition-colors"
          title="Delete chat session"
        >
          <Trash2 size={14} />
        </button>
      </div>
    ))
  )}
</div>

      <button
        onClick={handleNewSession}
        className="mt-4 py-2 text-sm rounded-md bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold transition-colors shadow-md shadow-teal-500/10"
      >
         + New Chat
      </button>
    </div>

    {/* Main Chat Area */}
    <div className="h-full flex-1 w-full p-2 flex flex-col overflow-hidden">
      <div className="p-4 h-full flex flex-col bg-slate-950/30 backdrop-blur-sm rounded-2xl overflow-hidden justify-between">
        {messages.length === 0 ? (
          // Welcome Screen
          <div className="text-center space-y-6 flex flex-col items-center justify-center h-full">
            <h1 className="md:text-4xl text-3xl font-extrabold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent italic tracking-tight">
              Welcome to NexusAI
            </h1>
            <p className="text-slate-400 text-sm max-w-md">
              Your local LLaMA model is ready. Start a conversation or select a previous session.
            </p>

            {/* Input area */}
            <div className="w-full max-w-lg mt-10">
              <form
                onSubmit={handleSubmit}
                className="flex items-center space-x-2 rounded-2xl bg-slate-900 border border-slate-800 p-2 shadow-2xl hover:border-slate-700/80 transition-all focus-within:border-teal-500/50"
              >
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  className="flex-1 min-h-[50px] max-h-[100px] p-2 focus:outline-none text-slate-200 bg-transparent placeholder-slate-500 text-sm resize-none"
                  placeholder="Ask Nova anything..."
                  rows={2}
                  disabled={loading}
                />
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-slate-950 font-semibold transition-all duration-300 ${
                    loading
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                      : "bg-teal-500 hover:bg-teal-600 shadow-lg shadow-teal-500/20"
                  }`}
                  disabled={loading}
                >
                  {loading ? "..." : "Send"}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <div></div>
              <button
                onClick={handleClear}
                className="bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              >
                End Session
              </button>
            </div>

            {/* Chat Container */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto text-sm text-slate-200 p-4 rounded-xl space-y-4 flex flex-col mb-4 bg-slate-950/20 border border-slate-800/40"
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words shadow-md max-w-[75%] whitespace-pre-wrap border
                      ${
                        msg.role === "user"
                          ? "bg-gradient-to-r from-teal-600 to-cyan-600 border-teal-500/30 text-white rounded-br-none"
                          : "bg-slate-900 border-slate-800/80 text-slate-200 rounded-bl-none"
                      }`}
                  >
                    {msg.role === "bot"
                      ? formatResponse(msg.text)
                      : msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input area */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center border border-slate-800 rounded-xl bg-slate-900 p-2 focus-within:border-teal-500/40 focus-within:ring-1 focus-within:ring-teal-500/40 transition-all"
            >
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                className="flex-1 p-2 bg-transparent text-slate-200 resize-none focus:outline-none placeholder-slate-500 text-sm"
                rows={1}
                placeholder="Message Nova..."
                disabled={loading}
              />
              <button
                type="submit"
                className={`p-2 rounded-xl flex items-center justify-center transition-all shadow-md
                  ${
                    loading
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-teal-500 hover:bg-teal-600 text-slate-950"
                  }`}
                disabled={loading}
              >
                {loading ? (
                  <span className="text-xs">...</span>
                ) : (
                  <ArrowUp size={18} />
                )}
              </button>
            </form>

            {responseTime && (
              <p className="text-[11px] text-slate-500 mt-2 text-center">
                ⏱️ response latency: {(responseTime / 1000).toFixed(2)}s
              </p>
            )}
          </>
        )}
      </div>
    </div>
  </div>
);
}
export default OraChat;
