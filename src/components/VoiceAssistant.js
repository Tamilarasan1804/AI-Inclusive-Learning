import React from "react";

const VoiceAssistant = () => {
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      onClick={() => speak("Hello! I am your voice assistant.")}
      className="mt-4 px-4 py-2 bg-pink-600 text-white rounded-lg shadow hover:bg-pink-700"
    >
      🎤 Speak
    </button>
  );
};

export default VoiceAssistant;
