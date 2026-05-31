import { useState } from "react";

function Navbar({ dbStatus = "Connected" }) {
  const [model, setModel] = useState("Vizzy-Creative-GPT");

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b border-[#303030] bg-[#212121] select-none h-[60px] shrink-0">
      <div className="flex items-center gap-3">
        {/* Sleek Gradient Logo Icon */}
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-md shadow-purple-900/30">
          V
        </div>
        <div>
          <span className="font-semibold text-lg tracking-tight text-white">Vizzy Chat</span>
          <span className="text-xs text-purple-400 font-medium ml-1.5 px-1.5 py-0.5 rounded bg-purple-950/60 border border-purple-800/40">
            Creative Assistant
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* ChatGPT Style Model Dropdown */}
        <div className="relative">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="appearance-none bg-[#2f2f2f] hover:bg-[#353535] border border-[#3e3e3e] text-[#ececec] text-sm rounded-lg px-3 py-1.5 pr-8 focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer transition-colors"
          >
            <option value="Vizzy-Creative-GPT">Vizzy-Creative (GPT-Image-1)</option>
            <option value="DALL-E-3">DALL-E-3 (High Quality)</option>
            <option value="DALL-E-2">DALL-E-2 (Variations)</option>
            <option value="Pollinations">Pollinations (Dynamic Free)</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-400">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>

        {/* Database Status Dot */}
        <div className="flex items-center gap-1.5 text-xs text-[#b4b4b4]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="hidden sm:inline">System Ready</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
