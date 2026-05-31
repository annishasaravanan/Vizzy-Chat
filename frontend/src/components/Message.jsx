import ImageGallery from "./ImageGallery";

function Message({ message, onRefine }) {
  const isUser = message.sender === "user";
  
  // Format intent for display
  const getIntentBadgeColor = (intent) => {
    switch (intent?.toLowerCase()) {
      case "poster":
        return "bg-pink-950 text-pink-300 border-pink-800/50";
      case "logo":
        return "bg-cyan-950 text-cyan-300 border-cyan-800/50";
      case "video":
        return "bg-amber-950 text-amber-300 border-amber-800/50";
      default: // image
        return "bg-purple-950 text-purple-300 border-purple-800/50";
    }
  };

  return (
    <div className={`flex w-full py-4 border-b border-[#2a2a2a]/60 ${isUser ? "bg-[#212121]" : "bg-[#2b2b2b]/30"}`}>
      <div className="flex gap-4 max-w-4xl mx-auto w-full px-4 md:px-6">
        
        {/* Avatar */}
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold text-white shrink-0 select-none">
            U
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0 select-none shadow-md shadow-purple-950/50">
            AI
          </div>
        )}

        {/* Message Content Area */}
        <div className="flex-1 overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1.5 select-none">
            <span className="font-semibold text-sm text-[#ececec]">
              {isUser ? "You" : "Vizzy AI"}
            </span>
            
            {/* Show detected intent badge for Assistant responses */}
            {!isUser && message.intent && (
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getIntentBadgeColor(message.intent)}`}>
                Intent: {message.intent.charAt(0).toUpperCase() + message.intent.slice(1)}
              </span>
            )}
          </div>

          {/* Text content */}
          <div className="text-[#d1d1d1] text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap">
            {message.text}
          </div>

          {/* User Attached Upload Image */}
          {isUser && message.imagePath && (
            <div className="mt-3 relative w-48 aspect-square rounded-lg overflow-hidden border border-[#3e3e3e] bg-[#1a1a1a]">
              <img
                src={message.imagePath.startsWith("/") ? `http://localhost:8000${message.imagePath}` : message.imagePath}
                alt="Attached reference"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-semibold text-gray-200 bg-black/60 backdrop-blur-sm rounded border border-gray-700/50">
                Uploaded Reference
              </div>
            </div>
          )}

          {/* Assistant Generated Image Variations Grid */}
          {!isUser && message.images && message.images.length > 0 && (
            <ImageGallery images={message.images} onRefine={onRefine} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Message;
