import React from "react";
import AccessibilityToggle from "../components/AccessibilityToggle";
import VoiceAssistant from "../components/VoiceAssistant";

const Home = () => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-purple-700">Welcome to the Learning App 🚀</h1>
      <p className="mt-2 text-lg">Your colorful and accessible journey begins here.</p>
      <AccessibilityToggle />
      <VoiceAssistant />
    </div>
  );
};

export default Home;
