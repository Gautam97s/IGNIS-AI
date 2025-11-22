import React from 'react';
import { Detection, DetectionLabel } from '../types';

interface BoundingBoxOverlayProps {
  detections: Detection[];
}

const BoundingBoxOverlay: React.FC<BoundingBoxOverlayProps> = ({ detections }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
      {detections.map((det, index) => {
        // Safety check: skip if box_2d is missing or invalid
        if (!det.box_2d || !Array.isArray(det.box_2d) || det.box_2d.length !== 4) {
          return null;
        }
        
        const [ymin, xmin, ymax, xmax] = det.box_2d;
        
        // Convert 0-1000 to percentage
        const top = (ymin / 1000) * 100;
        const left = (xmin / 1000) * 100;
        const height = ((ymax - ymin) / 1000) * 100;
        const width = ((xmax - xmin) / 1000) * 100;

        const isFire = det.label === DetectionLabel.Fire;
        const borderColor = isFire ? 'border-red-500' : 'border-blue-300';
        const shadowColor = isFire ? 'shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'shadow-[0_0_10px_rgba(147,197,253,0.3)]';
        const labelBg = isFire ? 'bg-red-600' : 'bg-blue-500';

        return (
          <div
            key={index}
            className={`absolute border-2 ${borderColor} ${shadowColor} transition-all duration-500 ease-out`}
            style={{
              top: `${top}%`,
              left: `${left}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
          >
            {/* Label Tag */}
            <div className={`absolute -top-7 left-0 px-2 py-0.5 text-[10px] font-bold text-white rounded ${labelBg} shadow-sm tracking-wider uppercase`}>
              {det.label} {det.confidence}%
            </div>
            
            {/* Corner accents for tech feel */}
            <div className={`absolute -top-[2px] -left-[2px] w-2 h-2 border-t-2 border-l-2 ${borderColor}`} />
            <div className={`absolute -top-[2px] -right-[2px] w-2 h-2 border-t-2 border-r-2 ${borderColor}`} />
            <div className={`absolute -bottom-[2px] -left-[2px] w-2 h-2 border-b-2 border-l-2 ${borderColor}`} />
            <div className={`absolute -bottom-[2px] -right-[2px] w-2 h-2 border-b-2 border-r-2 ${borderColor}`} />
          </div>
        );
      })}
    </div>
  );
};

export default BoundingBoxOverlay;