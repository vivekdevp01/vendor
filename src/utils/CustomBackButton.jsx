import React from "react";
import "@/css/BackButton.css";

const CustomBackButton = () => {
  return (
    <button className="button">
      <svg className="svgIcon" viewBox="0 0 384 512">
        <path d="M41.4 214.6c-12.5-12.5-12.5-32.8 0-45.3l160-160c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3L141.2 160H448c17.7 0 32 14.3 32 32s-14.3 32-32 32H141.2l105.4 105.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0l-160-160z"></path>
      </svg>
    </button>
  );
};

export default CustomBackButton;
