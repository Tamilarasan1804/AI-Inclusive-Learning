import React from "react";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2 className="logo">Learning App</h2>
      <button className="new-chat">+ New Chat</button>
      <div className="saved-chats">
        <p>📂 Saved Chat 1</p>
        <p>📂 Saved Chat 2</p>
      </div>
    </div>
  );
}

export default Sidebar;
