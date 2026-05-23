import React from "react";

const LessonCard = ({ title, description }) => {
  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 text-white shadow-lg hover:scale-105 transition">
      <h2 className="text-xl font-bold">{title}</h2>
      <p>{description}</p>
    </div>
  );
};

export default LessonCard;
