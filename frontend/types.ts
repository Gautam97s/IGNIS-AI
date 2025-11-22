export enum DetectionLabel {
  Fire = "Fire",
  Smoke = "Smoke"
}

export interface Detection {
  label: DetectionLabel;
  confidence: number;
  // normalized 0-1000 coordinates [ymin, xmin, ymax, xmax]
  box_2d: [number, number, number, number]; 
}

export interface AnalysisResult {
  detections: Detection[];
}