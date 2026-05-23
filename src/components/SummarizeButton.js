import React, { useState } from "react";

function SummarizeButton() {
  const [open, setOpen] = useState(false);
  const [searchKey, setSearchKey] = useState("");
  const [summary, setSummary] = useState("");

  // Basic summarization: splits input text into first 3 sentences as clues
  const generateSummary = (text) => {
    if (!text.trim()) return "Please enter content to summarize.";
    const sentences = text.match(/[^\.!\?]+[\.!\?]+/g) || [text];
    return sentences.slice(0, 3).map((s, i) => `${i + 1}. ${s.trim()}`).join("\n\n");
  };

  const handleSummarizeClick = () => {
    setSummary(generateSummary(searchKey));
    setOpen(true);
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", gap: 10 }}>
        <input
          type="text"
          placeholder="Enter text to summarize..."
          value={searchKey}
          onChange={(e) => setSearchKey(e.target.value)}
          style={{
            flexGrow: 1,
            padding: "10px",
            fontSize: "16px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={handleSummarizeClick}
          style={{
            backgroundColor: "#21a56c",
            color: "white",
            border: "none",
            borderRadius: "6px",
            padding: "10px 20px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Summarize
        </button>
      </div>

      {open && (
        <div
          style={{
            marginTop: 20,
            backgroundColor: "#222",
            color: "#eee",
            borderRadius: "12px",
            padding: 20,
            whiteSpace: "pre-wrap",
            fontSize: 16,
            lineHeight: 1.5,
            boxShadow: "0 4px 20px rgba(0,0,0,0.75)",
            position: "relative",
          }}
        >
          <h4 style={{ marginTop: 0, marginBottom: 12 }}>Summary</h4>
          <p>{summary}</p>
          <button
            onClick={() => setOpen(false)}
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              background: "transparent",
              border: "none",
              color: "#eee",
              fontSize: 18,
              cursor: "pointer",
            }}
            aria-label="Close summary"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default SummarizeButton;
