import React from "react";
import Sidebar from "../components/Sidebar";
import FilterBar from "../components/FilterBar";
import ChatWindow from "../components/ChatWindow";
import InputBar from "../components/InputBar";
import SummarizeButton from "../components/SummarizeButton";

function Home() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <FilterBar />
        <ChatWindow />
        <InputBar />
      </div>
      <SummarizeButton />
    </div>
  );
}

export default Home;
