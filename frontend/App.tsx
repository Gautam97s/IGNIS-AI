import React, { useState, useRef, useCallback } from 'react';
import { analyzeImage } from './services/geminiService';
import { Detection } from './types';
import BoundingBoxOverlay from './components/BoundingBoxOverlay';
import DetectionList from './components/DetectionList';
import { UploadIcon, FireIcon } from './components/Icons';

const App: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    // Reset state
    setLoading(true);
    setError(null);
    setDetections([]);
    
    // Read file for display
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      setImageSrc(base64Data);
      
      
      try {
        const result = await analyzeImage(file);
        setDetections(result.detections);
      } catch (err) {
        setError("Failed to analyze image. Please check your API key or try another image.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center font-sans selection:bg-red-500/30">
      
      {/* Header */}
      <header className="w-full max-w-6xl flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                <FireIcon className="w-6 h-6 text-white" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">IGNIS <span className="text-slate-500 font-light">AI</span></h1>
                <p className="text-xs text-slate-400 tracking-wider uppercase">Fire & Smoke Detection System</p>
            </div>
        </div>
        <div className="hidden md:flex items-center space-x-4 text-xs text-slate-500">
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div> SYSTEM ONLINE</span>
             <span>v2.5.0</span>
        </div>
      </header>

      {/* Main Dashboard Card */}
      <main className="w-full max-w-6xl glass-panel rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-3 min-h-[600px]">
        
        {/* Left Column: Image Viewer (Takes 2/3 width on lg) */}
        <div className="lg:col-span-2 p-6 bg-black/20 relative flex flex-col border-b lg:border-b-0 lg:border-r border-white/5">
            
            {/* Toolbar */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-slate-200">Live Feed Analysis</h2>
                <button 
                    onClick={triggerUpload}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-full transition-all shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                >
                    <UploadIcon className="w-3 h-3" />
                    UPLOAD MEDIA
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </div>

            {/* Image Container */}
            <div 
                className="flex-1 relative w-full bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden group transition-colors hover:border-slate-600"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                {imageSrc ? (
                    <div className="relative w-full h-full flex items-center justify-center bg-black">
                        <img 
                            src={imageSrc} 
                            alt="Analyzed content" 
                            className="max-w-full max-h-full object-contain"
                        />
                        {/* Overlay Detections */}
                        {!loading && detections.length > 0 && (
                            <BoundingBoxOverlay detections={detections} />
                        )}
                        
                        {/* Scanning Effect overlay when loading */}
                        {loading && (
                            <div className="absolute inset-0 z-10 bg-slate-900/60 flex flex-col items-center justify-center backdrop-blur-sm">
                                <div className="w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent absolute top-1/2 animate-[scan_2s_ease-in-out_infinite]"></div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center p-10 cursor-pointer" onClick={triggerUpload}>
                        <div className="w-20 h-20 mx-auto rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                            <UploadIcon className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-slate-300 font-medium text-lg">Drop Image Here</h3>
                        <p className="text-slate-500 text-sm mt-2">or click to browse files</p>
                    </div>
                )}
            </div>
            
            {/* Status Footer */}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>CAM_01 // REZ: AUTO</span>
                {error ? (
                   <span className="text-red-400">{error}</span>
                ) : (
                   <span>LATENCY: {loading ? '...' : '12ms'}</span>
                )}
            </div>
        </div>

        {/* Right Column: Detection Panel */}
        <div className="p-6 bg-slate-900/40 flex flex-col h-full">
            <h2 className="text-lg font-medium text-slate-200 mb-6 flex items-center justify-between">
                <span>Objects Detected</span>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono">{detections.length}</span>
            </h2>
            
            <div className="flex-1 overflow-hidden relative">
                <DetectionList detections={detections} loading={loading} hasImage={!!imageSrc} />
            </div>

            {/* Legend / Info */}
            <div className="mt-6 pt-6 border-t border-white/5">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-orange-500 to-red-600"></div>
                        <span className="text-xs text-slate-400">Fire Conf.</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-slate-400 to-blue-400"></div>
                        <span className="text-xs text-slate-400">Smoke Conf.</span>
                    </div>
                </div>
            </div>
        </div>
      </main>
      
      {/* Keyframes for Scan Animation */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes shimmer {
            100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default App;