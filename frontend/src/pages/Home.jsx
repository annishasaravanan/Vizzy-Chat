import { useState, useEffect } from "react";
import api from "../api/api";
import Navbar from "../components/Navbar";
import History from "./History";
import ChatWindow from "../components/ChatWindow";
import PromptInput from "../components/PromptInput";

function Home() {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState(null);

  // Fetch all conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await api.get("/conversations");
      setConversations(response.data || []);
    } catch (error) {
      console.error("Failed to fetch conversation history:", error);
    }
  };

  // Select a conversation from sidebar history and render its prompt and variations
  const handleSelectConversation = (id) => {
    const selected = conversations.find((c) => c.id === id);
    if (!selected) return;

    setActiveConvId(id);
    
    // Construct chat window messages from the historical conversation record
    const userMsg = {
      id: `${id}-user`,
      sender: "user",
      text: selected.prompt,
      imagePath: selected.response.image_path || null,
    };
    
    const aiMsg = {
      id: `${id}-ai`,
      sender: "assistant",
      text: selected.response.text,
      images: selected.response.images || [],
      intent: selected.response.intent || "image",
    };

    setMessages([userMsg, aiMsg]);
    setAttachedImage(null); // Clear any in-progress uploads
  };

  // Delete a conversation from history
  const handleDeleteConversation = async (id) => {
    try {
      await api.delete(`/conversations/${id}`);
      
      // Update UI state
      setConversations((prev) => prev.filter((c) => c.id !== id));
      
      if (activeConvId === id) {
        handleNewChat();
      }
    } catch (error) {
      console.error("Failed to delete conversation:", error);
      alert("Failed to delete conversation from history.");
    }
  };

  // Reset chat interface to start a brand new generation session
  const handleNewChat = () => {
    setMessages([]);
    setActiveConvId(null);
    setAttachedImage(null);
  };

  // Send a prompt to the backend
  const handleSendMessage = async (promptText, imagePath) => {
    if (!promptText.trim()) return;

    // 1. Create a local message list including user message
    const newMsgId = Date.now();
    const userMsg = {
      id: `${newMsgId}-user`,
      sender: "user",
      text: promptText,
      imagePath: imagePath,
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      // 2. Post to backend /generate
      const response = await api.post("/generate", {
        prompt: promptText,
        image_path: imagePath,
      });

      const data = response.data;
      
      // 3. Append assistant response containing variations and intent
      const aiMsg = {
        id: `${data.id}-ai`,
        sender: "assistant",
        text: data.response.text,
        images: data.response.images || [],
        intent: data.response.intent || "image",
      };

      setMessages((prev) => [...prev, aiMsg]);
      setActiveConvId(data.id);
      
      // 4. Reload conversations to update history sidebar
      await fetchConversations();

    } catch (error) {
      console.error("Generation error:", error);
      
      const errMsg = {
        id: `${newMsgId}-error`,
        sender: "assistant",
        text: "Sorry, I encountered an error while trying to process your request. Please ensure the backend is running and try again.",
        images: [],
        intent: "error",
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Callback when user hovers over variation and clicks "Refine / Transform"
  const handleRefineVariation = (imageUrl) => {
    // imageUrl is either absolute or local path (e.g. /generated/filename.png)
    // We pass it to the prompt input so the user can send a transformation command
    setAttachedImage(imageUrl);
    
    // Smooth scroll to PromptInput if needed
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#212121]">
      {/* Top Navbar */}
      <Navbar />

      <div className="flex-1 flex overflow-hidden w-full">
        {/* Left Sidebar History */}
        <History
          conversations={conversations}
          activeId={activeConvId}
          onSelect={handleSelectConversation}
          onDelete={handleDeleteConversation}
          onNewChat={handleNewChat}
        />

        {/* Right Chat Area */}
        <main className="flex-1 flex flex-col justify-between overflow-hidden bg-[#212121]">
          {/* Scrollable messages or landing suggestions */}
          <ChatWindow
            messages={messages}
            loading={loading}
            onSend={handleSendMessage}
            onRefine={handleRefineVariation}
          />

          {/* Persistent Prompt input panel */}
          <PromptInput
            onSend={handleSendMessage}
            loading={loading}
            attachedImage={attachedImage}
            setAttachedImage={setAttachedImage}
          />
        </main>
      </div>
    </div>
  );
}

export default Home;