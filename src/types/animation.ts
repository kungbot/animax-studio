export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  id: string;
  tool: 'pencil' | 'brush' | 'eraser' | 'bucket' | 'shape';
  shapeType?: 'line' | 'rect' | 'circle';
  color: string;
  size: number;
  opacity: number;
  points: Point[];
}

export interface Layer {
  id: string;
  name: string;
  opacity: number; // 0 to 1
  visible: boolean;
  strokes: Stroke[];
}

export interface Frame {
  id: string;
  layers: Layer[];
}

export interface Project {
  id: string;
  name: string;
  fps: number;
  width: number;
  height: number;
  frames: Frame[];
  currentFrameIndex: number;
  createdAt: string;
  thumbnail?: string;
}

export interface PlaybackState {
  isPlaying: boolean;
  fps: number;
}
