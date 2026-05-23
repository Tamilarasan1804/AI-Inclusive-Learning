// App.js
import React, { useState, useEffect, useRef } from "react";
import './App.css';
import { createPortal } from "react-dom";
import { FaBars, FaHome, FaStar, FaRegStar, FaMicrophoneAlt, FaSearch, FaFilter } from 'react-icons/fa';
import { FaMicrophone, FaStop, FaPaperPlane } from "react-icons/fa";

import { openFilterPanel, startVoiceSpeedControl, goToHome, handleNavigationIntent } from './navigation';
import { Graph } from "react-d3-graph";
import { keywordBank } from "./keywords";








function Sidebar({ open, onClose, onNavigate }) {
  return (
   <div className={`sidebar ${open ? "open" : ""}`}>
      <button className="close-btn" onClick={onClose}>×</button>
      <nav>
        <button className="nav-btn" onClick={() => { onNavigate("home"); onClose(); }}>
          <FaHome /> Home
        </button>
        <button className="nav-btn" onClick={() => { onNavigate("favorites"); onClose(); }}>
          <FaStar /> Favorites
        </button>
      </nav>
    </div>
  );
}

let currentUtterance = null;
function speakText(text, ratePercent = 100) {
  if (window.speechSynthesis) {
    // stop any current speech
    window.speechSynthesis.cancel();
    currentUtterance = new SpeechSynthesisUtterance(text);
    // SpeechSynthesis rate expects a value ~0.1 - 10; use percent -> divide by 100
    currentUtterance.rate = Math.max(0.1, ratePercent / 100);
    currentUtterance.pitch = 1;
    currentUtterance.volume = 1;
    window.speechSynthesis.speak(currentUtterance);
  }
}

function stopSpeaking() {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}

function Message({
  msg,
  isFavorite,
  onToggleFavorite,
  onSummarize,
  onMindMap,
  fontSize,
  speechRate,
  mindmapData,
  mindmapLoading,
  isPausedRef   
}) {

  const formattedDate = msg.date
    ? new Date(msg.date).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

return (
  <div
    className="message bot"
    style={{ fontSize }}
onMouseEnter={() => {
  if (!msg.description) return;

  // if paused, don't restart speech
  if (isPausedRef.current) return;

  // stop old speech before starting new
  window.speechSynthesis.cancel();

  const txt = `${msg.title}. ${msg.description}`;
  speakText(txt, speechRate);
}}


  >
    <div>
      <b>{msg.title}</b><br />
      {formattedDate && <small style={{ color: "gray" }}>{formattedDate}</small>}
      <p>{msg.description}</p>
    </div>

    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
      <button
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className="fav-btn"
        onClick={onToggleFavorite}
      >
        {isFavorite ? <FaStar color="gold" /> : <FaRegStar />}
      </button>

      <button
        className="summarize-btn"
        style={{ marginTop: 10, fontSize: 14, padding: "6px 10px" }}
        onClick={() => onSummarize(msg)}
        aria-label="Summarize"
      >
        Summarize
      </button>

      <button
          className="mindmap-btn"
          onClick={() => onMindMap(msg)}
          style={{ marginTop: 10 }}
        >
          Generate MindMap
        </button>
      </div>

      {mindmapLoading && (
        <div className="text-blue-500 font-semibold mt-2">
          Generating mind map...
        </div>
      )}

      {mindmapData && <MindMapBox mindmap={mindmapData} />}
    </div>
);
}



function SummarizePopup({ open, summary, onClose }) {
  if (!open) return null;
  return createPortal(
    <div className="summarize-popup" role="dialog" aria-modal="true" aria-labelledby="summary-title">
      <div className="summarize-header">
        <h4 id="summary-title">Summary Clues</h4>
        <button className="close-popup" onClick={onClose} aria-label="Close summary popup">×</button>
      </div>
      <div className="summarize-content" style={{ whiteSpace: "pre-wrap" }}>{summary}</div>
    </div>,
    document.body
  );
}
// ------------------- Mind Map Box -------------------

function MindMapBox({ mindmap }) {
  if (!mindmap) return null;

  // Parse the mindmap JSON (in case it's a string)
  let parsed;
  try {
    parsed = typeof mindmap === "string" ? JSON.parse(mindmap) : mindmap;
  } catch (e) {
    return <div>Invalid mindmap data</div>;
  }

  // Create graph nodes and links
  const root = Object.keys(parsed)[0];
  const children = parsed[root] || [];

  const nodes = [{ id: root }, ...children.map((c) => ({ id: c }))];
  const links = children.map((c) => ({ source: root, target: c }));

  const data = { nodes, links };

const config = {
  nodeHighlightBehavior: true,
  height: 400,
  width: 600,
  panAndZoom: false,  // 👈 disables buggy transform handling
  d3: {
    gravity: -200,
  },
  node: {
    color: 'lightblue',
    size: 200,
    highlightStrokeColor: 'blue',
  },
  link: {
    highlightColor: 'lightblue',
  },
};




  return (
    <div
      style={{
        border: "2px solid #4A90E2",
        borderRadius: "12px",
        padding: "10px",
        marginTop: "12px",
        background: "#f9f9f9",
      }}
    >
      <h4 style={{ color: "#4A90E2", marginBottom: "8px" }}>🧠 Mind Map</h4>
      <div style={{ width: '100%', height: '400px', overflow: 'hidden' }}>
  {data.nodes && data.nodes.length > 0 && (
    <Graph
      id="mindmap"
      data={data}
      config={config}
    />
  )}
</div>

    </div>
  );
}

export default function App() {
  // Mindmap-related states
 const [mindmaps, setMindmaps] = useState({});
  const [mindmapLoading, setMindmapLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState("home");
  const [favorites, setFavorites] = useState([]);
  const [newsMessages, setNewsMessages] = useState([]);
  const [summarizeOpen, setSummarizeOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);
  const [searchKey, setSearchKey] = useState("");
  const [listening, setListening] = useState(false);
  const isPausedRef = useRef(false); // ✅ add here

  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    exam: "",
    state: "",
    subject: "",
    dateFrom: "",
    dateTo: "",
  });

  const recognitionRef = useRef();
  const voiceCommandRecognitionRef = useRef();
  const spacePressCount = useRef(0);
  const spacePressTimer = useRef(null);

  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  // speechRate is percentage (50 - 300). Default from localStorage if available.
  const [speechRate, setSpeechRate] = useState(() => {
    const saved = localStorage.getItem('speechRatePercent');
    return saved ? Number(saved) : 100;
  });
  const [summaryText, setSummaryText] = useState("");
const [summaryLoading, setSummaryLoading] = useState(false);


  // persist speechRate to localStorage
  useEffect(() => {
    localStorage.setItem('speechRatePercent', String(speechRate));
  }, [speechRate]);

  // Voice input for search with interim results
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      recognitionRef.current = null;
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (event) => {
      let interim_transcript = '';
      let final_transcript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final_transcript += event.results[i][0].transcript;
        } else {
          interim_transcript += event.results[i][0].transcript;
        }
      }
      setSearchKey(final_transcript + interim_transcript);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognition) recognition.abort();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }
    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Triple spacebar press detection for voice navigation commands
  useEffect(() => {
    const onSpaceKeyDown = (e) => {
      if (e.code === "Space") {
        spacePressCount.current += 1;
        if (spacePressTimer.current) clearTimeout(spacePressTimer.current);

        if (spacePressCount.current >= 3) {
          startVoiceNavigationCommand();
          spacePressCount.current = 0;
          clearTimeout(spacePressTimer.current);
          spacePressTimer.current = null;
        } else {
          spacePressTimer.current = setTimeout(() => {
            spacePressCount.current = 0;
          }, 3000);
        }
      }
    };
    window.addEventListener("keydown", onSpaceKeyDown);
    return () => window.removeEventListener("keydown", onSpaceKeyDown);
  }, []);

  // Start voice command recognition for navigation
  // Start voice command recognition for navigation
  console.log("SpeechRecognition object:", window.SpeechRecognition || window.webkitSpeechRecognition);

const startVoiceNavigationCommand = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech Recognition not supported in this browser.");
    return;
  }
  if (voiceCommandRecognitionRef.current) voiceCommandRecognitionRef.current.abort();

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = async (event) => {
  const commandText = event.results[0][0].transcript;
  console.log("Voice command captured:", commandText);
alert(`Voice command captured: ${commandText}`);


  try {
    const resp = await fetch("http://localhost:5000/api/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: commandText })
    });
    const data = await resp.json();
    console.log("Flask response:", data);
    const intent = data.predicted_intent;
    console.log("Predicted intent:", intent);

    // Pass the state setters to navigation.js
    handleNavigationIntent(intent, setPage, setFilters, setSpeechRate, voiceCommandRecognitionRef);


  } catch (err) {
    console.error("Intent API error:", err);
  }
};

  recognition.onerror = () => {
    alert("Voice command recognition error.");
  };

  recognition.start();
  voiceCommandRecognitionRef.current = recognition;
};


  // Voice filter input
  const startVoiceFilterInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    if (voiceCommandRecognitionRef.current) voiceCommandRecognitionRef.current.abort();

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    alert("Please say filters like: exam UPSC, state Maharashtra, subject economy");

    recognition.onresult = (event) => {
      const voiceText = event.results[0][0].transcript.toLowerCase();
      setFilters(prev => {
        const newFilters = { ...prev };
        if (voiceText.includes("upsc")) newFilters.exam = "upsc";
        if (voiceText.includes("ssc")) newFilters.exam = "ssc";
        if (voiceText.includes("bank")) newFilters.exam = "bank";

        if (voiceText.includes("maharashtra")) newFilters.state = "mh";
        if (voiceText.includes("uttar pradesh")) newFilters.state = "up";
        if (voiceText.includes("tamil nadu")) newFilters.state = "tn";

        if (voiceText.includes("polity")) newFilters.subject = "polity";
        if (voiceText.includes("economy")) newFilters.subject = "economy";
        if (voiceText.includes("science")) newFilters.subject = "science";
        if (voiceText.includes("environment")) newFilters.subject = "environment";
        if (voiceText.includes("sports")) newFilters.subject = "sports";

        return newFilters;
      });
      alert("Filters updated from voice input.");
    };

    recognition.onerror = () => alert("Voice filter recognition error.");

    recognition.start();
    voiceCommandRecognitionRef.current = recognition;
  };

  // Voice speed control (fast/slow -> +/-50%)
  const startVoiceSpeedControl = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    if (voiceCommandRecognitionRef.current) voiceCommandRecognitionRef.current.abort();

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    alert("Please say 'slow' or 'fast' to adjust voice speed.");

    recognition.onresult = (event) => {
      const voiceText = event.results[0][0].transcript.toLowerCase();
      setSpeechRate(prev => {
        if (voiceText.includes("slow")) {
          const newSpeed = Math.max(50, prev - 50); // minimum 50%
          alert(`Voice speed slowed: ${newSpeed}%`);

          return newSpeed;
        } else if (voiceText.includes("fast")) {
          const newSpeed = Math.min(300, prev + 50); // max 300%
         alert(`Voice speed increased: ${newSpeed}%`);

          return newSpeed;
        } else {
          alert("Did not recognize speed command.");
          return prev;
        }
      });
    };

    recognition.onerror = () => alert("Voice speed recognition error.");

    recognition.start();
    voiceCommandRecognitionRef.current = recognition;
  };


// ✅ 1️⃣ Move applyFilters to top (before useMemo and fetchNews)
const applyFilters = (items) => {
  return items.filter(item => {
    const txt = (item.title + " " + (item.description || "")).toLowerCase();

    const matchesCategory = (category, key) => {
      if (!key) return true;
      const keywords = keywordBank[category][key] || [];
      return keywords.some(k => txt.includes(k.toLowerCase()));
    };

    if (!matchesCategory("exam", filters.exam)) return false;
    if (!matchesCategory("subject", filters.subject)) return false;
    if (!matchesCategory("state", filters.state)) return false;

    if (filters.dateFrom && item.date) {
      const art = new Date(item.date);
      const from = new Date(filters.dateFrom + "T00:00:00");
      if (art < from) return false;
    }
    if (filters.dateTo && item.date) {
      const art = new Date(item.date);
      const to = new Date(filters.dateTo + "T23:59:59");
      if (art > to) return false;
    }

    return true;
  });
};


// ✅ 2️⃣ useMemo only returns filtered messages
const filteredNews = React.useMemo(() => {
  return applyFilters(newsMessages);
}, [newsMessages, filters]);


// ✅ 3️⃣ fetch only gets data — no filtering here
const fetchNews = () => {
  setLoading(true);

  const params = new URLSearchParams();
  if (searchKey) params.append("q", searchKey);
  if (filters.dateFrom) params.append("date_from", filters.dateFrom);
  if (filters.dateTo) params.append("date_to", filters.dateTo);

  fetch(`http://localhost:5000/api/news?${params.toString()}`)
    .then(res => res.json())
    .then(data => {
      setNewsMessages(data); // ✅ RAW DATA ONLY
      setLoading(false);
    })
    .catch(err => {
      console.error("Fetch error:", err);
      setLoading(false);
    });
};





useEffect(() => {
  fetchNews();
}, [filters, searchKey]);

const handleSearch = e => {
  e.preventDefault();
  fetchNews();
};



  const toggleFavorite = msg => {
    if (favorites.some(f => f.title === msg.title)) {
      setFavorites(favorites.filter(f => f.title !== msg.title));
    } else {
      setFavorites([...favorites, msg]);
    }
  };

 const generateSummary = newsItem => {
  if (!newsItem || !newsItem.description) return "No description available.";

  const sentences = newsItem.description.match(/[^.!?]+[.!?]/g) || [newsItem.description];

  const clues = sentences.slice(0, 5).map((s, i) => `${i + 1}. ${s.trim()}`);

  return clues.join("\n\n");
};



  const handleSummarize = async (newsItem) => {
  setSelectedNews(newsItem);
  setSummarizeOpen(true);
  setSummaryLoading(true);
  setSummaryText(""); // Clear previous summary

  try {
    const resp = await fetch("http://localhost:5000/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newsItem.description || "" })
    });
    const data = await resp.json();
    setSummaryText(data.summary || "No summary available.");
  } catch (err) {
    setSummaryText("Failed to fetch summary.");
  }
  setSummaryLoading(false);
};

// Mindmap generation
  const handleMindMap = async (msg) => {
    const title = msg.title;
    setMindmapLoading((prev) => ({ ...prev, [title]: true }));

    try {
      const response = await fetch("http://localhost:5000/api/mindmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: msg.description || msg.title }),
      });

      const data = await response.json();
      setMindmaps((prev) => ({
        ...prev,
        [title]: data.mindmap || "No mindmap generated.",
      }));
    } catch (err) {
      setMindmaps((prev) => ({
        ...prev,
        [title]: "Mindmap generation failed.",
      }));
    } finally {
      setMindmapLoading((prev) => ({ ...prev, [title]: false }));
    }
  };


  // Triple-click pause/resume speech synthesis
  // ✅ Pause/Resume speech using SHIFT key instead of triple-click
useEffect(() => {
  const handleKeyDown = (e) => {
    if (e.key === "Shift") {
      if (window.speechSynthesis.speaking) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          isPausedRef.current = false;
        } else {
          window.speechSynthesis.pause();

          isPausedRef.current = true;
        }
      }
    }
  };

  window.addEventListener("keydown", handleKeyDown, true); // ✅ capture phase
  return () => window.removeEventListener("keydown", handleKeyDown, true);
}, []);



 return (
  <div className={`container${darkMode ? ' dark' : ''}`}>
    {/* Sidebar toggle */}
    <button 
      aria-label="Open sidebar" 
      className="sidebar-toggle" 
      onClick={() => setSidebarOpen(true)}
    >
      <FaBars size={22} />
    </button>
    <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onNavigate={setPage} />

      {/* TopBar */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 12,
        padding: '12px 20px',
        position: 'fixed',
        top: '54px',
        right: 0,
        width: '100%',
        boxSizing: 'border-box',
        background: darkMode ? '#111' : 'transparent',
        zIndex: 1100,
      }}>
        <button
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          style={{
            background: darkMode ? '#222' : '#eee',
            color: darkMode ? '#ffd700' : '#222',
            border: '1px solid #ccc',
            borderRadius: 18,
            padding: '7px 16px',
            fontWeight: 500,
            cursor: 'pointer'
          }}
          onClick={() => setDarkMode(d => !d)}
        >
          {darkMode ? '🌙 Dark' : '☀ Light'}
        </button>

        {/* Font size controls */}
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <button aria-label="Decrease font size" style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #bbb', borderRadius: 12 }} disabled={fontSize <= 12} onClick={() => setFontSize(f => Math.max(12, f - 2))}>A-</button>
          <span style={{ minWidth: 28, textAlign: 'center' }}>{fontSize}px</span>
          <button aria-label="Increase font size" style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #bbb', borderRadius: 12 }} disabled={fontSize >= 24} onClick={() => setFontSize(f => Math.min(24, f + 2))}>A+</button>
        </span>
      </div>

      {/* Search and Filter Section */}
      {page === "home" && (
        <main className="main" style={{ fontSize }}>
          {/* Filter Bar */}
          <div className="filter-bar" style={{ position: "fixed", top: 0, left: 0, width: '100%', background: darkMode ? '#22293c' : '#f9f9f9', zIndex: 1100 }}>
            <div style={{ flex: 1 }}></div>
            <button aria-label="Toggle filter dropdown" className="filter-btn" onClick={() => setShowFilters(!showFilters)}>
              <FaFilter />
            </button>
            {showFilters &&
              createPortal(
                <div className="filters-popup" style={{ background: darkMode ? '#333' : '#fff', border: '1px solid #ccc', padding: 10, borderRadius: 8, boxShadow: '0 2px 10px rgba(0,0,0,0.15)', position: 'fixed', top: '48px', right: '20px', zIndex: 1500 }}>
                  <select value={filters.exam} onChange={e => setFilters(f => ({ ...f, exam: e.target.value }))}>
                    <option value="">Exam</option>
                    <option value="upsc">UPSC</option>
                    <option value="ssc">SSC</option>
                    <option value="bank">Banking</option>
                    <option value="other">Other</option>
                  </select>
                  <select value={filters.state} onChange={e => setFilters(f => ({ ...f, state: e.target.value }))}>
                    <option value="">State</option>
                    <option value="up">Uttar Pradesh</option>
                    <option value="mh">Maharashtra</option>
                    <option value="tn">Tamil Nadu</option>
                  </select>
                  <select value={filters.subject} onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}>
                    <option value="">Subject</option>
                    <option value="polity">Polity</option>
                    <option value="economy">Economy</option>
                    <option value="science">Science & Tech</option>
                    <option value="environment">Environment</option>
                    <option value="sports">Sports</option>
                  </select>
                  <input type="date" value={filters.dateFrom} onChange={e => setFilters(f => ({ ...f, dateFrom: e.target.value }))} style={{ minWidth: 150 }} />
                  <input type="date" value={filters.dateTo} onChange={e => setFilters(f => ({ ...f, dateTo: e.target.value }))} style={{ minWidth: 150 }} />
                </div>,
                document.body
              )
            }
          </div>

          {/* Search Form */}
          <form className="search-form" onSubmit={handleSearch} style={{ margin: "80px auto 20px", maxWidth: 360, zIndex: 1101, position: 'relative' }}>
            <div className="search-row" style={{ display: "flex", borderRadius: 24, boxShadow: "0 0 7px rgba(66,133,244,0.3)", overflow: "hidden", background: darkMode ? "#22293c" : "#e6f7ff" }}>
              <input
                type="text"
                value={searchKey}
                onChange={e => setSearchKey(e.target.value)}
                className="search-input"
                placeholder="Search..."
                style={{
                  flexGrow: 1,
                  padding: "12px 20px",
                  fontSize: 16,
                  border: "none",
                  outline: "none",
                  color: darkMode ? "#e7ecf4" : "#111",
                  backgroundColor: 'transparent',
                  transition: "background 0.2s, color 0.2s",
                }}
              />
  <button
  type="button"
  onClick={toggleListening}
  className={`mic-btn ${listening ? "listening" : ""}`}
  style={{
    width: 48,
    border: "none",
    backgroundColor: listening ? "#3aab54" : "#2196f3",
    color: "#fff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    transition: "background-color 0.3s ease",
  }}
  aria-label={listening ? "Stop voice input" : "Start voice input"}
>
  <FaMicrophoneAlt />
  </button>
<button
  type="submit"
  className="search-button"
  style={{
    width: 48,
    border: "none",
    backgroundColor: "#2196f3",
    color: "#fff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    transition: "background-color 0.3s ease",
  }}
  aria-label="Submit search"
>
  <FaSearch />
</button>

            </div>
          </form>

          {/* News List */}
          <div className="chat-panel" style={{ marginTop: 10, paddingLeft: 40, paddingRight: 40, fontSize }}>
            {loading ? (
  <p>Loading...</p>
) : filteredNews.length === 0 ? (
  <p>No news found for selected filters.</p>
) : (
  filteredNews.map((msg, idx) => (
   <Message
  key={idx}
  msg={msg}
  fontSize={fontSize}
  isFavorite={favorites.some(f => f.title === msg.title)}
  onToggleFavorite={() => toggleFavorite(msg)}
  onSummarize={handleSummarize}
  onMindMap={handleMindMap}
  speechRate={speechRate}
  mindmapData={mindmaps[msg.title]}
  mindmapLoading={mindmapLoading[msg.title]}
  isPausedRef={isPausedRef}   // ✅ add this
/>

  ))
)}

          </div>

          {/* Summarize Popup */}
          <SummarizePopup
  open={summarizeOpen}
  summary={summaryLoading ? "Summarizing..." : summaryText}
  onClose={() => setSummarizeOpen(false)}
/>

        </main>
      )}

      {page === "favorites" && (
        <main className="main" style={{ fontSize }}>
          <h2>Favorites</h2>
          <div className="chat-panel" style={{ fontSize }}>
            {favorites.length ? (
              favorites.map((msg, idx) => {
                const formattedDate = msg.date
                  ? new Date(msg.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                  : "";

                return (
                  <div key={idx} className="message bot">
                    <b>{msg.title}</b><br />
                    {formattedDate && <small style={{ color: "gray" }}>{formattedDate}</small>}
                    <p>{msg.description}</p>
                    <FaStar style={{ color: "gold", marginLeft: 8 }} />
                  </div>
                );
              })
            ) : (
              <p>No favorites yet.</p>
            )}
          </div>
        </main>
      )}

      {/* Floating Speech Speed Control (bottom-right) */}
      <div style={{
        position: "fixed",
        bottom: 20,
        right: 20,
        background: darkMode ? "#222" : "#fff",
        padding: "12px 16px",
        borderRadius: 12,
        boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
        zIndex: 2000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <strong>Speed</strong>
          <div style={{ minWidth: 60, textAlign: "right" }}>{speechRate}%</div>
        </div>

        <input
          type="range"
          min="50"
          max="300"
          step="50"
          value={speechRate}
          onChange={e => setSpeechRate(Number(e.target.value))}
          style={{ width: 140 }}
          aria-label="Speech speed slider"
        />

        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setSpeechRate(prev => Math.max(50, prev - 50))} style={{ padding: "6px 8px", borderRadius: 8 }}>-50</button>
          <button onClick={() => setSpeechRate(100)} style={{ padding: "6px 8px", borderRadius: 8 }}>100%</button>
          <button onClick={() => setSpeechRate(prev => Math.min(300, prev + 50))} style={{ padding: "6px 8px", borderRadius: 8 }}>+50</button>
        </div>
      </div>
    </div>
  );
}