import { useState } from "react";

function ImageGallery({ images, onRefine }) {
  const [lightboxImage, setLightboxImage] = useState(null);

  const handleDownload = (imageUrl) => {
    // We call the backend download proxy endpoint to bypass CORS.
    const encodedUrl = encodeURIComponent(imageUrl);
    window.open(`http://localhost:8000/api/download?url=${encodedUrl}`, "_blank");
  };

  return (
    <div className="mt-4">
      {/* 2x2 Grid of variations */}
      <div className="grid grid-cols-2 gap-3 max-w-2xl">
        {images.map((imgUrl, index) => (
          <div
            key={index}
            className="group relative aspect-square rounded-xl overflow-hidden border border-[#3e3e3e] bg-[#1a1a1a] shadow-md transition-all duration-300 hover:shadow-purple-900/10 hover:border-purple-800/40"
          >
            {/* Variation Image */}
            <img
              src={imgUrl.startsWith("/") ? `http://localhost:8000${imgUrl}` : imgUrl}
              alt={`Variation ${index + 1}`}
              className="w-full h-full object-cover image-zoom"
              loading="lazy"
            />

            {/* Variation Badge Label */}
            <div className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold text-gray-300 bg-black/60 backdrop-blur-sm rounded border border-gray-700/50">
              V{index + 1}
            </div>

            {/* Hover Actions Panel */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
              {/* Fullscreen Lightbox Button */}
              <button
                onClick={() => setLightboxImage(imgUrl)}
                title="View Full Size"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-transform duration-200 active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                </svg>
              </button>

              {/* Refine / Transform Button */}
              <button
                onClick={() => onRefine(imgUrl)}
                title="Refine this image"
                className="w-10 h-10 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center backdrop-blur-sm transition-transform duration-200 active:scale-95 shadow-lg shadow-purple-900/30"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3 3L22 4" />
                </svg>
              </button>

              {/* CORS-safe Download Button */}
              <button
                onClick={() => handleDownload(imgUrl)}
                title="Download Image"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-transform duration-200 active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal overlay */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 text-gray-300 hover:text-white text-sm flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close
            </button>

            {/* Display Image in Lightbox */}
            <img
              src={lightboxImage.startsWith("/") ? `http://localhost:8000${lightboxImage}` : lightboxImage}
              alt="Preview"
              className="max-w-full max-h-[75vh] object-contain rounded-lg border border-[#3e3e3e] shadow-2xl"
            />

            {/* Lightbox Actions */}
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => handleDownload(lightboxImage)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-purple-900/30"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Full Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageGallery;
