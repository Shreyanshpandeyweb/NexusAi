import React, { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import { generateLLMResponse } from "../utils/chatUtils/chatapi.js";
import { formatResponse } from "../utils/chatUtils/chatFormater.jsx";
import {
  saveRagChat,
  getRagChats,
  getAllRagSessions,
  deleteRagSession
} from "../utils/chatUtils/chatapi.js";
import { ArrowUp, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
function RagChat() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [kbs, setKbs] = useState([]); // KB list
  const [selectedKb, setSelectedKb] = useState(""); // selected KB (UI-only for now)
  const userId = "guest";
  const [sessionId, setSessionId] = useState(
    localStorage.getItem("ora_session_id") || uuidv4()
  );
  const chatContainerRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
 const navigate = useNavigate();

  // 🧭 Load current session chats
 // 🧭 Load current session chats
useEffect(() => {
  (async () => {
    try {
      const data = await getRagChats(userId, sessionId);
      if (Array.isArray(data)) {
        const msgs = data.flatMap((msg) => [
          {
            role: "user",
            text: msg.question || "",
          },
          {
            role: "bot",
            text: msg.answer || "",
            citations: msg.citations || [], // ✅ include citations
          },
        ]);
        setMessages(msgs);
        console.log("🧾 Loaded messages with citations:", msgs);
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
      const allSessions = await getAllRagSessions(userId);
      // console.log("📂 Loaded all sessions:", allSessions);
      setSessions(allSessions);
    })();
  }, []);

  // ✅ Load KB list (UI only)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://localhost:5000/rag/list_kbs");
        if (!res.ok) {
          throw new Error("Failed to fetch KBs");
        }
        const data = await res.json();
        const list = data.kbs || [];
        setKbs(list);
        if (list.length > 0 && !selectedKb) setSelectedKb(list[0]);
      } catch (err) {
        console.error("❌ Failed to load KBs:", err);
      }
    })();
    // run once on mount
  }, []);

  // 🧭 Select a session
  const handleSessionSelect = async (id) => {
  setSessionId(id);
  localStorage.setItem("ora_session_id", id);

  try {
    const data = await getRagChats(userId, id);
    if (Array.isArray(data)) {
      const msgs = data.flatMap((msg) => [
  { role: "user", text: msg.question || "" },
  { 
    role: "bot", 
    text: msg.answer || "", 
    citations: msg.citations || []  // ✅ Include citations
  },
]);

      setMessages(msgs);
    } else {
      setMessages([]);
    }
  } catch (err) {
    console.error("❌ Failed to fetch chats for session:", err);
    setMessages([]);
  }
};
const refreshSessions = async () => {
  const allSessions = await getAllRagSessions(userId);
  setSessions(allSessions);
};



  // 🆕 New session
  const handleNewSession = () => {
    refreshSessions();
    const newSession = uuidv4();
    setSessionId(newSession);
    localStorage.setItem("ora_session_id", newSession);
    setMessages([]);
    console.log("🆕 Started new session:", newSession);

  };

  // 🧹 End + start fresh session
  const handleClear = async () => {
    try {
      const allSessions = await getAllRagSessions(userId);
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


  const handleDeleteSession = async (id) => {
    refreshSessions();
  const confirmDelete = window.confirm("🗑️ Are you sure you want to delete this chat session?");
  if (!confirmDelete) return;

  try {
    await deleteRagSession(userId, id);
    alert("✅ Chat session deleted successfully!");

    const updated = sessions.filter((s) => s.session_id !== id);
    setSessions(updated);

    if (id === sessionId && updated.length > 0) {
      setSessionId(updated[0].session_id);
    } else if (updated.length === 0) {
      handleNewSession();
    }
  } catch (err) {
    console.error("❌ Failed to delete session:", err);
    alert("❌ Failed to delete session. Please try again.");
  }
};

  // 💬 Submit handler
 const handleSubmit = async (e) => {
  e.preventDefault();
  if (!prompt.trim() || !selectedKb) return;

  setLoading(true);
  const userMessage = { role: "user", text: prompt };
  setMessages((prev) => [...prev, userMessage]);
  setPrompt("");

  try {
    const res = await fetch("http://localhost:5000/ragChat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kb_name: selectedKb,
        query: prompt,
        user_id: userId,
        session_id: sessionId,
      }),
    });

    const data = await res.json();

    /// 🧩 Extract citations safely
const citations = Array.isArray(data.citations)
  ? data.citations
  : Array.isArray(data.context_docs)
  ? data.context_docs
  : [];



    // ✅ Save chat (still using text only)
    await saveRagChat(
  userId,
  sessionId,
  prompt.trim(),
  data.text || data.answer,
  citations // ✅ send citations to backend
);


    // ✅ Append bot message WITH citations
    const botMessage = {
      role: "bot",
      text: data.text || data.answer,
      citations: citations,
    };

    setMessages((prev) => [...prev, botMessage]);
  } catch (err) {
    console.error("❌ Chat error:", err);
  } finally {
    setLoading(false);
  }
};


function BotMessageWithCitations({ msg }) {
  const [showCitations, setShowCitations] = useState(false);

  return (
    <div>
      {/* Main Answer */}
      <div>{formatResponse(msg.text)}</div>
      
      {/* Toggle button */}
      <button
        onClick={() => setShowCitations(!showCitations)}
        className="mt-2 text-xs text-teal-400 hover:underline focus:outline-none"
      >
        {showCitations ? "Hide Citations ▲" : "Show Citations ▼"}
      </button>

      {/* Collapsible panel */}
      {showCitations && (
        console.log("Citations:", msg.citations),
        <div className="mt-2 bg-gray-900 border border-gray-700 p-3 rounded-lg text-xs text-gray-300 max-h-48 overflow-auto">
          {msg.citations && msg.citations.length > 0 ? (
            msg.citations.map((c, idx) => (
              <div key={idx} className="mb-2 border-b border-gray-800 pb-1">
                <p className="font-semibold text-gray-200">
                  Source {idx + 1}:
                </p>
                <p className="whitespace-pre-line text-gray-400">{c}</p>
              </div>
            ))
          ) : (
            <p>No citations found for this response.</p>
          )}
        </div>
      )}
    </div>
  );
}




  return (
    <div className="text-slate-200 bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-2xl w-full flex h-[calc(100vh-80px)] overflow-hidden shadow-2xl mb-2">
      {/* Sidebar */}
      <div className="w-56 h-full bg-slate-950/80 border-r border-slate-800/80 text-white p-4 flex flex-col shadow-lg">
        <div className="mb-4">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex justify-between items-center bg-slate-900 border border-slate-800 hover:bg-slate-800 p-2 rounded-md transition"
          >
            <div className="flex items-center gap-2">
              <Menu size={18} className="text-slate-300" />
              <span className="text-sm font-semibold text-slate-200">Nexus RAG</span>
            </div>
            {isCollapsed ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronRight size={18} className="text-slate-400" />}
          </button>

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

        {/* 🗑️ Delete icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteSession(s.session_id);
          }}
          className="ml-2 text-red-400 hover:text-red-500 transition-colors"
          title="Delete session"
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
            // Welcome screen + KB selection
            <div className="text-center space-y-6 flex flex-col items-center justify-center h-full">
              <h1 className="md:text-4xl text-3xl font-extrabold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent italic tracking-tight">
                Welcome to Nexus RAG
              </h1>
              <p className="text-slate-400 text-sm max-w-md">
                Select a Knowledge Base to begin querying your documents using RAG.
              </p>

              {/* KB selector */}
              <div className="flex flex-col items-center space-y-3 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl max-w-sm w-full">
                <label className="text-slate-300 text-xs font-semibold uppercase tracking-wider">Select Knowledge Base</label>
                <select
                  value={selectedKb}
                  onChange={(e) => setSelectedKb(e.target.value)}
                  className="bg-slate-950 text-slate-100 border border-slate-800 text-sm p-2 rounded-xl focus:border-teal-500/40 focus:outline-none w-full"
                >
                  <option value="">-- Choose KB --</option>
                  {kbs.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              {/* Input appears only when KB is selected */}
              {selectedKb && (
                <div className="w-full max-w-lg mt-6">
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
                      placeholder="Query knowledge base..."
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
              )}
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                {/* Left spacer - intentionally empty */}
                <div></div>

                {/* KB selector (UI-only) */}
                <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">KB:</label>
                  <select
                    value={selectedKb}
                    onChange={(e) => setSelectedKb(e.target.value)}
                    className="bg-slate-950 text-slate-100 border border-slate-850 text-xs p-1 px-2 rounded-lg focus:outline-none"
                  >
                    <option value="">(none)</option>
                    {kbs.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                {/* End session button on right */}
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
                      {msg.role === "bot" ? (
                        <BotMessageWithCitations msg={msg} />
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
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
                  placeholder="Ask something..."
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

export default RagChat;
