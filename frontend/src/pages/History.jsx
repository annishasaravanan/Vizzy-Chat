import { useMemo } from "react";

function History({ conversations, activeId, onSelect, onDelete, onNewChat }) {
  
  // Helper to group conversations by date ranges (Today, Yesterday, Older)
  const groupedConversations = useMemo(() => {
    const today = [];
    const yesterday = [];
    const older = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

    conversations.forEach((conv) => {
      const convDate = new Date(conv.created_at).getTime();
      if (convDate >= startOfToday) {
        today.push(conv);
      } else if (convDate >= startOfYesterday) {
        yesterday.push(conv);
      } else {
        older.push(conv);
      }
    });

    return [
      { label: "Today", items: today },
      { label: "Yesterday", items: yesterday },
      { label: "Older", items: older },
    ].filter(group => group.items.length > 0);
  }, [conversations]);

  return (
    <aside className="w-[260px] h-full bg-[#171717] border-r border-[#303030] flex flex-col shrink-0 select-none">
      
      {/* New Chat Button */}
      <div className="p-3.5 border-b border-[#242424]">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#3e3e3e] hover:border-gray-500 text-sm font-medium text-white hover:bg-white/5 transition-all active:scale-[0.98] cursor-pointer"
        >
          <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-thin">
        {groupedConversations.length === 0 ? (
          <div className="text-xs text-gray-500 text-center mt-6">
            No history yet
          </div>
        ) : (
          groupedConversations.map((group) => (
            <div key={group.label} className="space-y-1">
              {/* Group Label (e.g. Today) */}
              <h3 className="text-[11px] font-semibold text-gray-500 px-3 uppercase tracking-wider mb-2">
                {group.label}
              </h3>
              
              {/* Group Items */}
              <div className="space-y-0.5">
                {group.items.map((conv) => {
                  const isActive = conv.id === activeId;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => onSelect(conv.id)}
                      className={`group relative flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#2f2f2f] text-white"
                          : "text-gray-400 hover:bg-[#202020] hover:text-gray-200"
                      }`}
                    >
                      {/* Left icon depending on intent */}
                      <div className="flex items-center gap-2.5 overflow-hidden w-full pr-6">
                        <svg className="w-4 h-4 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="truncate text-xs md:text-sm font-medium">
                          {conv.prompt}
                        </span>
                      </div>

                      {/* Delete Trash Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Avoid selecting the chat when clicking delete
                          onDelete(conv.id);
                        }}
                        title="Delete conversation"
                        className="absolute right-2 opacity-0 group-hover:opacity-100 text-gray-500 hover:text-rose-400 p-1 rounded hover:bg-black/30 transition-all"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Branding info */}
      <div className="p-3 border-t border-[#242424] text-center text-[10px] text-gray-600 bg-[#141414] select-none">
        Vizzy Chat v1.0.0
      </div>
    </aside>
  );
}

export default History;
