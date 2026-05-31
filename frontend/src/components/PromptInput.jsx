import { useState, useRef, useEffect } from "react";
import api from "../api/api";

function PromptInput({ onSend, loading, attachedImage, setAttachedImage }) {
  const [prompt, setPrompt] = useState("");
  const [uploading, setUploading] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea height as text grows
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [prompt]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (loading || uploading) return;
    
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) return;

    onSend(cleanPrompt, attachedImage);
    setPrompt("");
    setAttachedImage(null); // Reset attachment after sending
  };

  // Keyboard shortcut: Press Enter to submit, Shift+Enter for new line
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Immediate upload handler
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      // Set the path of the uploaded file returned by backend
      setAttachedImage(response.data.filepath);
    } catch (err) {
      console.error("Image upload failed:", err);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
      // Reset input value to allow uploading same file again if needed
      e.target.value = "";
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 md:pb-6 bg-[#212121]">
      <form onSubmit={handleSubmit} className="relative flex flex-col w-full rounded-2xl border border-[#3e3e3e] bg-[#2f2f2f] focus-within:border-purple-500/60 focus-within:ring-1 focus-within:ring-purple-500/20 transition-all duration-200">
        
        {/* Upload Thumbnail Preview Area */}
        {attachedImage && (
          <div className="flex items-center gap-3 p-3 border-b border-[#3e3e3e] bg-[#282828] rounded-t-2xl">
            <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#444] bg-[#1a1a1a]">
              <img
                src={`http://localhost:8000${attachedImage}`}
                alt="Upload preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center text-[10px] transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="text-xs text-gray-400">
              <span className="font-semibold text-gray-300 block">Attached reference image</span>
              Ready to transform
            </div>
          </div>
        )}

        {/* Input Text Area & Actions row */}
        <div className="flex items-end gap-2 p-2">
          {/* File Upload Hidden Input & Trigger Button */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
            disabled={loading || uploading}
          />
          
          <button
            type="button"
            onClick={triggerUpload}
            disabled={loading || uploading}
            title="Attach image for transformation"
            className="flex items-center justify-center w-10 h-10 rounded-xl hover:bg-[#3e3e3e] text-gray-400 hover:text-white transition-colors disabled:opacity-50 select-none shrink-0"
          >
            {uploading ? (
              <svg className="animate-spin h-5 w-5 text-purple-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            )}
          </button>

          {/* Autogrow Prompt Input */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            placeholder={
              attachedImage 
                ? "Describe how to transform this image (e.g. 'Convert into Pixar style')..." 
                : "Message Vizzy Chat (e.g. 'Create a luxury coffee poster')..."
            }
            className="flex-1 max-h-[200px] resize-none bg-transparent py-2.5 px-2 text-[#ececec] placeholder-gray-400 text-sm md:text-base focus:outline-none scrollbar-thin outline-none"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || uploading || !prompt.trim()}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-[#3a3a3a] text-white disabled:text-gray-500 transition-all duration-200 select-none shrink-0"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
      </form>
      
      {/* Footer Info disclaimer */}
      <div className="text-[10px] md:text-xs text-center text-gray-500 mt-2 select-none">
        Vizzy Chat can make mistakes. Verify important visual assets.
      </div>
    </div>
  );
}

export default PromptInput;
