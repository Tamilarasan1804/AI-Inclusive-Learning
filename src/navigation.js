// navigation.js

import { useRef } from "react";

// Navigate to Home
export function goToHome(setPage) {
  setPage("home");
}

// Open Filter Panel via voice
export function openFilterPanel(setFilters, voiceCommandRecognitionRef) {
  alert("Listening for filters...");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;
  if (voiceCommandRecognitionRef.current) voiceCommandRecognitionRef.current.abort();

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    const voiceText = event.results[0][0].transcript.toLowerCase();
    setFilters(prev => {
      const newFilters = { ...prev };

      // Exam
      if (voiceText.includes("upsc")) newFilters.exam = "upsc";
      if (voiceText.includes("ssc")) newFilters.exam = "ssc";
      if (voiceText.includes("bank")) newFilters.exam = "bank";

      // State
      if (voiceText.includes("maharashtra")) newFilters.state = "mh";
      if (voiceText.includes("uttar pradesh")) newFilters.state = "up";
      if (voiceText.includes("tamil nadu")) newFilters.state = "tn";

      // Subject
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
}

// Voice speed control
export function startVoiceSpeedControl(setSpeechRate, voiceCommandRecognitionRef) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;

  if (voiceCommandRecognitionRef.current) voiceCommandRecognitionRef.current.abort();

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  alert("Listening for speed command: say 'slow' or 'fast'");

  recognition.onresult = (event) => {
    const voiceText = event.results[0][0].transcript.toLowerCase().trim();
    console.log("Detected speed command:", voiceText);

    setSpeechRate(prev => {
      let newSpeed = prev;

      // DECREASE speed keywords
      if (
  voiceText.includes("slow") ||
  voiceText.includes("slower") ||
  voiceText.includes("slow down") ||
  voiceText.includes("decrease") ||
  voiceText.includes("reduce") ||
  voiceText.includes("down") ||
  voiceText.includes("reduce speed")
) {
  newSpeed = Math.max(50, prev - 50);
  alert(`Voice speed decreased: ${newSpeed}%`);
} else if (
  voiceText.includes("fast") ||
  voiceText.includes("faster") ||
  voiceText.includes("increase") ||
  voiceText.includes("up") ||
  voiceText.includes("raise") ||
  voiceText.includes("increase speed")
) {
  newSpeed = Math.min(300, prev + 50);
  alert(`Voice speed increased: ${newSpeed}%`);
} else {
  alert("Did not recognize speed command. Say 'slow' or 'fast'.");
}

      return newSpeed;
    });
  };

  recognition.onerror = (err) => {
    console.error("Voice speed recognition error:", err);
    alert("Voice speed recognition error.");
  };

  recognition.onend = () => {
    console.log("Voice speed recognition session ended.");
  };

  recognition.start();
  voiceCommandRecognitionRef.current = recognition;
}

// Handle voice navigation intent from Flask API
export function handleNavigationIntent(intent, setPage, setFilters, setSpeechRate, voiceCommandRecognitionRef) {
  switch(intent) {
    case "NAVIGATE_HOME":
      goToHome(setPage);
      break;
    case "APPLY_FILTERS":
      openFilterPanel(setFilters, voiceCommandRecognitionRef);
      break;
    case "SPEED_CONTROL":
      startVoiceSpeedControl(setSpeechRate, voiceCommandRecognitionRef);
      break;
    default:
      console.warn("Unrecognized intent:", intent);
  }
}