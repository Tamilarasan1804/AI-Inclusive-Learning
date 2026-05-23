import React from "react";
import LessonCard from "../components/LessonCard";

const Lessons = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <LessonCard title="Math Magic ✨" description="Learn numbers in the most fun way." />
      <LessonCard title="Science Wonders 🔬" description="Explore the mysteries of science." />
      <LessonCard title="History Adventure 📜" description="Travel back in time with stories." />
    </div>
  );
};

export default Lessons;
