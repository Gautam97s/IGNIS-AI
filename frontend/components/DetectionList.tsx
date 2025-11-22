import React from 'react';
import { Detection, DetectionLabel } from '../types';
import { FireIcon, SmokeIcon, AlertTriangleIcon } from './Icons';

interface DetectionListProps {
  detections: Detection[];
  loading: boolean;
  hasImage: boolean;
}

const DetectionList: React.FC<DetectionListProps> = ({ detections, loading, hasImage }) => {
  
  if (!hasImage) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 border border-slate-700/50">
          <AlertTriangleIcon className="w-8 h-8 opacity-50" />
        </div>
        <p className="text-sm font-medium tracking-wide">Awaiting Image Input</p>
        <p className="text-xs mt-2 opacity-60">Upload a surveillance feed or image to begin analysis.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-full max-w-[200px] space-y-3">
          <div className="h-2 bg-slate-800 rounded overflow-hidden relative">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500 to-transparent w-1/2 animate-[shimmer_1s_infinite] translate-x-[-100%]" />
          </div>
          <p className="text-center text-xs text-blue-400 animate-pulse tracking-widest uppercase">System Scanning...</p>
        </div>
      </div>
    );
  }

  if (detections.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400">
        <div className="w-12 h-12 rounded-full bg-green-900/20 border border-green-800 flex items-center justify-center mb-3">
           <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <p className="font-medium">No Threats Detected</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 overflow-y-auto pr-2 max-h-[600px] scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
      {detections.map((det, idx) => {
        const isFire = det.label === DetectionLabel.Fire;
        return (
          <div 
            key={idx} 
            className="group relative overflow-hidden rounded-xl bg-slate-900/40 border border-slate-800/60 p-4 transition-all hover:bg-slate-800/40 hover:border-slate-700"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${isFire ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-400'}`}>
                  {isFire ? <FireIcon className="w-5 h-5" /> : <SmokeIcon className="w-5 h-5" />}
                </div>
                <span className={`font-semibold ${isFire ? 'text-red-100' : 'text-blue-100'}`}>
                  {det.label}
                </span>
              </div>
              <span className="text-sm font-mono text-slate-400">{det.confidence}%</span>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out ${
                  isFire 
                    ? 'bg-gradient-to-r from-orange-600 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' 
                    : 'bg-gradient-to-r from-slate-500 to-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]'
                }`}
                style={{ width: `${det.confidence}%` }}
              />
            </div>
            
            {/* Subtle highlight effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </div>
        );
      })}
    </div>
  );
};

export default DetectionList;