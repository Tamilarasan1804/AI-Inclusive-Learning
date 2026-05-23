import React, { useState } from "react";

const AccessibilityToggle = () => {
  const [highContrast, setHighContrast] = useState(false);

  return (
    <button
      onClick={() => setHighContrast(!highContrast)}
      className={`px-4 py-2 rounded-lg mt-4 ${
        highContrast ? "bg-black text-yellow-300" : "bg-blue-500 text-white"
      }`}
    >
      {highContrast ? "🌙 High Contrast Mode" : "☀️ Normal Mode"}
    </button>
  );
};

export default AccessibilityToggle;
