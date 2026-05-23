import React from "react";
import { Send } from "lucide-react";

function InputBar() {
  return (
    <div className="input-bar">
      <input type="text" placeholder="Type your message..." />
      <button><Send size={18} /></button>
    </div>
  );
}

export default InputBar;
