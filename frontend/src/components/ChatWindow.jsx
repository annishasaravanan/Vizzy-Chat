import { useEffect, useRef } from "react";
import Message from "./Message";

const SUGGESTIONS = [
  {
    title: "Create Coffee Poster",
    subtitle: "Design a luxury poster for roast blend",
    prompt: "Create a luxury coffee poster",
    icon: "☕",
  },
  {
    title: "Renaissance Portrait",
    subtitle: "Turn reference image into a oil painting",
    prompt: "Turn this image into a Renaissance oil painting",
    icon: "🎨",
  },
  {
    title: "Pixar 3D Logo",
    subtitle: "Make a playful 3D logo design",
    prompt: "Create a Pixar style 3D mascot logo",
    icon: "🧸",
  },
  {
    title: "Futuristic Video ad",
    subtitle: "Generate dynamic cyberpunk frames",
    prompt: "Create a cyberpunk video storyboard for a watch",
    icon: "⌚",
  },
];

function ChatWindow({ messages, loading, onSend, onRefine }) {
  const scrollRef = useRef(null);

  // Automatically scroll to the bottom when messages or loading state changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col bg-[#212121] scrollbar-thin" ref={scrollRef}>
      
      {/* Empty State suggestions */}
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full px-4 select-none">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-bold text-3xl text-white shadow-lg shadow-purple-950/40 mb-4">
              V
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">How can Vizzy Chat help you today?</h2>
            <p className="text-[#b4b4b4] text-sm">
              Generate multiple variations of graphics, logos, posters, or upload an image to transform it!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
            {SUGGESTIONS.map((item, idx) => (
              <div
                key={idx}
                onClick={() => onSend(item.prompt, null)}
                className="group p-4 bg-[#2f2f2f] hover:bg-[#353535] border border-[#3e3e3e] hover:border-purple-500/50 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-purple-950/10 text-left active:scale-[0.99]"
              >
                <div className="text-xl mb-1.5">{item.icon}</div>
                <div className="font-semibold text-white text-sm group-hover:text-purple-400 transition-colors">
                  {item.title}
                </div>
                <div className="text-xs text-gray-400">
                  {item.subtitle}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Active Messages List */
        <div className="flex-1">
          {messages.map((message) => (
            <Message
              key={message.id}
              message={message}
              onRefine={onRefine}
            />
          ))}

          {/* Typing/Generating Loading Bubble */}
          {loading && (
            <div className="flex w-full py-4 border-b border-[#2a2a2a]/60 bg-[#2b2b2b]/30">
              <div className="flex gap-4 max-w-4xl mx-auto w-full px-6">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0 select-none shadow-md shadow-purple-950/50">
                  AI
                </div>
                <div className="flex-1 py-1">
                  <span className="font-semibold text-sm text-[#ececec] block mb-2 select-none">
                    Vizzy AI
                  </span>
                  
                  {/* Elegant Typing Dot Wave */}
                  <div className="flex items-center h-[20px] select-none">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="text-xs text-gray-500 ml-2 animate-pulse">
                      Generating 4 variations...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ChatWindow;
