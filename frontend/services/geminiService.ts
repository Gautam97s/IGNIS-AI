import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, DetectionLabel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("http://localhost:8000/detect", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Backend error");
  }

  const data = await response.json();
  
  // Transform backend response to frontend format
  const detections = (data.detections || []).map((det: any) => {
    // Convert box format from {x, y, width, height} (0-1 normalized) to [ymin, xmin, ymax, xmax] (0-1000 normalized)
    const box = det.box || {};
    const xmin = (box.x || 0) * 1000;
    const ymin = (box.y || 0) * 1000;
    const xmax = ((box.x || 0) + (box.width || 0)) * 1000;
    const ymax = ((box.y || 0) + (box.height || 0)) * 1000;
    
    // Convert label string to DetectionLabel enum
    const labelStr = (det.label || "").toLowerCase();
    const label = labelStr.includes("fire") ? DetectionLabel.Fire : DetectionLabel.Smoke;
    
    return {
      label,
      confidence: det.confidence || 0,
      box_2d: [ymin, xmin, ymax, xmax] as [number, number, number, number],
    };
  });

  return { detections };
}
