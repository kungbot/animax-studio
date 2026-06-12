import React, { useRef, useEffect, useState } from 'react';
import { RotateCcw, RotateCw, Trash2, Download } from 'lucide-react';
import type { Frame, Point, Stroke } from '../types/animation';

interface StudioWorkspaceProps {
  frame: Frame;
  previousFrame?: Frame;
  nextFrame?: Frame;
  onionSkinEnabled: boolean;
  tool: 'pencil' | 'brush' | 'eraser' | 'bucket' | 'shape';
  shapeType: 'line' | 'rect' | 'circle';
  color: string;
  brushSize: number;
  brushOpacity: number;
  activeLayerId: string;
  onUpdateStrokes: (strokes: Stroke[]) => void;
  width: number;
  height: number;
  onExportPNG: (dataUrl: string) => void;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  frame,
  previousFrame,
  nextFrame,
  onionSkinEnabled,
  tool,
  shapeType,
  color,
  brushSize,
  brushOpacity,
  activeLayerId,
  onUpdateStrokes,
  width,
  height,
  onExportPNG,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [undoStack, setUndoStack] = useState<Stroke[][]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const activeLayer = frame.layers.find(l => l.id === activeLayerId) || frame.layers[0];

  // Helper: Get mouse coordinates relative to the canvas
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Account for CSS styling, zoom and translation
    return {
      x: Math.round((e.clientX - rect.left) * (canvas.width / rect.width)),
      y: Math.round((e.clientY - rect.top) * (canvas.height / rect.height))
    };
  };

  // Drawing handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 1 || e.shiftKey) {
      // Pan canvas (middle click or shift key)
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (!activeLayer || !activeLayer.visible) return;

    setIsDrawing(true);
    const coords = getCoordinates(e);
    setCurrentPoints([coords]);

    // Clear redo history on new action
    setRedoStack([]);
    // Save current strokes to undo history
    setUndoStack(prev => [...prev, [...activeLayer.strokes]]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
      return;
    }

    if (!isDrawing || !activeLayer || !activeLayer.visible) return;

    const coords = getCoordinates(e);
    setCurrentPoints(prev => [...prev, coords]);
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      return;
    }

    if (!isDrawing || !activeLayer) return;
    setIsDrawing(false);

    if (currentPoints.length > 0) {
      // Create new stroke object
      const newStroke: Stroke = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tool,
        shapeType: tool === 'shape' ? shapeType : undefined,
        color: tool === 'eraser' ? '#000000' : color,
        size: brushSize,
        opacity: tool === 'eraser' ? 1 : brushOpacity,
        points: currentPoints
      };

      // Add to list of strokes and trigger update
      const updatedStrokes = [...activeLayer.strokes, newStroke];
      onUpdateStrokes(updatedStrokes);
    }
    setCurrentPoints([]);
  };

  // Undo / Redo mechanics
  const handleUndo = () => {
    if (undoStack.length === 0 || !activeLayer) return;
    const prevStrokes = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setRedoStack(prev => [...prev, [...activeLayer.strokes]]);
    onUpdateStrokes(prevStrokes);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !activeLayer) return;
    const nextStrokes = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    setUndoStack(prev => [...prev, [...activeLayer.strokes]]);
    onUpdateStrokes(nextStrokes);
  };

  const handleClear = () => {
    if (!activeLayer) return;
    if (confirm('Clear all strokes on this layer?')) {
      setUndoStack(prev => [...prev, [...activeLayer.strokes]]);
      onUpdateStrokes([]);
    }
  };

  // Canvas drawing loop
  const drawStrokes = (ctx: CanvasRenderingContext2D, strokes: Stroke[], tintColor?: string) => {
    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      ctx.beginPath();
      
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tintColor) {
        ctx.strokeStyle = tintColor;
        ctx.fillStyle = tintColor;
      } else {
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
      }

      // Handle shapes
      if (stroke.tool === 'shape') {
        const start = stroke.points[0];
        const end = stroke.points[stroke.points.length - 1];
        if (stroke.shapeType === 'line') {
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
        } else if (stroke.shapeType === 'rect') {
          ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
        } else if (stroke.shapeType === 'circle') {
          const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
          ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
          ctx.stroke();
        }
        return;
      }

      // Handle brush/pencil/eraser lines
      if (stroke.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
      
      // Reset composite operation
      ctx.globalCompositeOperation = 'source-over';
    });
  };

  // Main render function triggered on frame or tool update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Onion Skinning if enabled
    if (onionSkinEnabled) {
      // Previous frame (tinted Red)
      if (previousFrame) {
        ctx.globalAlpha = 0.3;
        previousFrame.layers.forEach(layer => {
          if (layer.visible) {
            drawStrokes(ctx, layer.strokes, '#ef4444');
          }
        });
      }
      // Next frame (tinted Teal/Blue)
      if (nextFrame) {
        ctx.globalAlpha = 0.3;
        nextFrame.layers.forEach(layer => {
          if (layer.visible) {
            drawStrokes(ctx, layer.strokes, '#14b8a6');
          }
        });
      }
      ctx.globalAlpha = 1.0;
    }

    // 2. Draw Current Frame Layers (bottom to top)
    // Create an offscreen canvas to composition layers with opacity and erasers correctly
    frame.layers.forEach(layer => {
      if (!layer.visible) return;

      const offscreen = document.createElement('canvas');
      offscreen.width = canvas.width;
      offscreen.height = canvas.height;
      const oCtx = offscreen.getContext('2d');
      if (!oCtx) return;

      // Draw vector strokes on offscreen layer
      drawStrokes(oCtx, layer.strokes);

      // Draw active stroke in progress if this is the active layer
      if (isDrawing && layer.id === activeLayerId && currentPoints.length > 1) {
        const tempStroke: Stroke = {
          id: 'temp',
          tool,
          shapeType: tool === 'shape' ? shapeType : undefined,
          color: tool === 'eraser' ? '#000000' : color,
          size: brushSize,
          opacity: tool === 'eraser' ? 1 : brushOpacity,
          points: currentPoints
        };
        drawStrokes(oCtx, [tempStroke]);
      }

      // Draw offscreen canvas to main canvas applying layer opacity
      ctx.globalAlpha = layer.opacity;
      ctx.drawImage(offscreen, 0, 0);
      ctx.globalAlpha = 1.0;
    });

  }, [frame, previousFrame, nextFrame, onionSkinEnabled, activeLayerId, isDrawing, currentPoints, tool, shapeType, color, brushSize, brushOpacity]);

  // Export frame image trigger
  const exportCurrentFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    onExportPNG(url);
  };

  const resetZoomPan = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#0b0f19', position: 'relative', overflow: 'hidden' }}>
      
      {/* Workspace top toolbar */}
      <div style={{ height: '48px', borderBottom: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px', zIndex: 10 }}>
        
        {/* Left options */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            style={{ background: 'none', border: 'none', color: undoStack.length > 0 ? 'white' : 'var(--text-muted)', cursor: undoStack.length > 0 ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}
          >
            <RotateCcw size={14} /> Undo
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            style={{ background: 'none', border: 'none', color: redoStack.length > 0 ? 'white' : 'var(--text-muted)', cursor: redoStack.length > 0 ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', marginLeft: '12px' }}
          >
            <RotateCw size={14} /> Redo
          </button>
        </div>

        {/* Zoom controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <button onClick={() => setZoom(prev => Math.max(0.5, prev - 0.15))} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
          <span>Zoom: {Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(prev => Math.min(3, prev + 0.15))} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
          <button onClick={resetZoomPan} style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '4px', color: 'white', fontSize: '10px', cursor: 'pointer' }}>Fit</button>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={exportCurrentFrame}
            style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-light)', color: 'white', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Download size={12} /> Snag PNG
          </button>
          <button
            onClick={handleClear}
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.25)', color: 'var(--accent-red)', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Trash2 size={12} /> Clear Layer
          </button>
        </div>
      </div>

      {/* Drawing Board Scroll Container */}
      <div 
        ref={containerRef}
        style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: isDragging ? 'grabbing' : 'default', overflow: 'hidden' }}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.05s ease',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="canvas-checkerboard"
            style={{
              display: 'block',
              width: `${width}px`,
              height: `${height}px`,
              cursor: tool === 'eraser' ? 'crosshair' : 'default',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
        </div>
      </div>
      
      {/* Zoom / Pan Help Overlay */}
      <div style={{ position: 'absolute', bottom: '16px', left: '16px', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', padding: '6px 12px', borderRadius: '4px', fontSize: '10px', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
        <span>Shift + Drag to pan Canvas</span>
        <span>|</span>
        <span>Scroll / Button to Zoom</span>
      </div>

    </div>
  );
};
