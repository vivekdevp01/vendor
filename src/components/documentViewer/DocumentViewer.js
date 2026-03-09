"use client";
import { FiFile, FiDownload, FiEye } from "react-icons/fi";

export default function DocumentViewer({ title, url }) {
  if (!url) {
    return (
      <div className="p-3 border rounded-lg ">
        <p className="text-sm text-gray-500">{title} not uploaded</p>
      </div>
    );
  }

  return (
    <div className="p-3 border rounded-lg flex justify-between items-center">
      <div className="flex items-center">
        <FiFile className="text-gray-400 mr-2" />
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="flex space-x-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1 text-blue-600 hover:text-blue-800"
          title="View"
        >
          <FiEye />
        </a>
        <a
          href={url}
          download
          className="p-1 text-gray-600 hover:text-gray-800"
          title="Download"
        >
          <FiDownload />
        </a>
      </div>
    </div>
  );
}
