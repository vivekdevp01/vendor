import React from "react";
import "@/css/loading.css";

const Loading = () => {
  return (
    <svg width="200" id="loading" height="200" viewBox="0 0 200 200">
      {/* <rect width="200" height="200" fill="#f1efe7" /> */}
      <text
        x="50%"
        y="50%"
        fontFamily="Poppins, sans-serif"
        className="animated-text"
        fontSize="48px"
      >
        VB
      </text>
    </svg>
  );
};

export default Loading;
