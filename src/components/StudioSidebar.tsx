import React from 'react';
import { Pencil, Brush, Eraser, PaintBucket, Circle, Square, Minus, Layers, Plus, Trash2, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import type { Layer } from '../types/animation';

interface StudioSidebarProps {
  tool: 'pencil' | 'brush' | 'eraser' | 'bucket' | 'shape';
  setTool: (tool: 'pencil' | 'brush' | 'eraser' | 'bucket' | 'shape') => void;
  shapeType: 'line' | 'rect' | 'circle';
  setShapeType: (type: 'line' | 'rect' | 'circle') => void;
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  brushOpacity: number;
  setBrushOpacity: (opacity: number) => void;
  
  // Layer details
  layers: Layer[];
  activeLayerId: string;
  setActiveLayerId: (id: string) => void;
  onAddLayer: () => void;
  onDeleteLayer: (id: string) => void;
  onToggleLayerVisibility: (id: string) => void;
  onUpdateLayerOpacity: (id: string, opacity: number) => void;
  onReorderLayer: (id: string, direction: 'up' | 'down') => void;
}

const COLORS = [
  '#f8fafc', '#94a3b8', '#ef4444', '#f97316', 
  '#eab308', '#22c55e', '#06b6d4', '#3b82f6', 
  '#6366f1', '#a855f7', '#ec4899', '#000000'
];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  tool,
  setTool,
  shapeType,
  setShapeType,
  color,
  setColor,
  brushSize,
  setBrushSize,
  brushOpacity,
  setBrushOpacity,
  layers,
  activeLayerId,
  setActiveLayerId,
  onAddLayer,
  onDeleteLayer,
  onToggleLayerVisibility,
  onUpdateLayerOpacity,
  onReorderLayer,
}) => {
  return (
    <div style={{ width: '280px', height: '100%', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)' }}>
      {/* SECTION 1: Toolbar */}
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '14px' }}>Drawing Tools</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
          {[
            { id: 'pencil', icon: Pencil, label: 'Pencil' },
            { id: 'brush', icon: Brush, label: 'Brush' },
            { id: 'eraser', icon: Eraser, label: 'Eraser' },
            { id: 'bucket', icon: PaintBucket, label: 'Fill' },
            { id: 'shape', icon: Circle, label: 'Shape' },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = tool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id as any)}
                style={{
                  height: '42px',
                  backgroundColor: isSelected ? 'var(--accent-indigo)' : 'var(--bg-tertiary)',
                  border: isSelected ? '1px solid var(--accent-purple)' : '1px solid var(--border-light)',
                  borderRadius: '8px',
                  color: isSelected ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease',
                }}
                title={t.label}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>

        {/* Shape Types if Shape tool is selected */}
        {tool === 'shape' && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            {[
              { id: 'line', icon: Minus, label: 'Line' },
              { id: 'rect', icon: Square, label: 'Rectangle' },
              { id: 'circle', icon: Circle, label: 'Circle' },
            ].map((st) => {
              const Icon = st.icon;
              const isShapeSelected = shapeType === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => setShapeType(st.id as any)}
                  style={{
                    flexGrow: 1,
                    height: '32px',
                    backgroundColor: isShapeSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-tertiary)',
                    border: isShapeSelected ? '1px solid var(--accent-indigo)' : '1px solid var(--border-light)',
                    borderRadius: '6px',
                    color: isShapeSelected ? 'white' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    gap: '4px',
                  }}
                >
                  <Icon size={12} />
                  {st.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: Brush Settings */}
      <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '16px' }}>Brush Attributes</h3>
        
        {/* Color Palette */}
        {tool !== 'eraser' && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Color</span>
              <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: color, border: '1px solid var(--text-muted)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    height: '24px',
                    backgroundColor: c,
                    border: color === c ? '2px solid white' : '1px solid rgba(0,0,0,0.3)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    boxShadow: color === c ? '0 0 6px var(--accent-indigo)' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Size Slider */}
        <div style={{ marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Width</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{brushSize}px</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
          />
        </div>

        {/* Opacity Slider */}
        {tool !== 'eraser' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Flow Opacity</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{Math.round(brushOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              value={brushOpacity * 100}
              onChange={(e) => setBrushOpacity(parseFloat(e.target.value) / 100)}
            />
          </div>
        )}
      </div>

      {/* SECTION 3: Layers Panel */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 20px 10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={14} />
            Layers ({layers.length})
          </span>
          <button
            onClick={onAddLayer}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-indigo)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2px',
              borderRadius: '4px',
            }}
            title="Add Layer"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Layer Stack */}
        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '12px' }}>
          {layers.map((layer, idx) => {
            const isActive = activeLayerId === layer.id;
            return (
              <div
                key={layer.id}
                style={{
                  padding: '10px',
                  backgroundColor: isActive ? 'var(--bg-tertiary)' : 'transparent',
                  border: isActive ? '1px solid var(--accent-indigo)' : '1px solid transparent',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  transition: 'all 0.15s ease',
                }}
                onClick={() => setActiveLayerId(layer.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '13px', fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {layer.name}
                  </span>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onToggleLayerVisibility(layer.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px' }}
                    >
                      {layer.visible ? <Eye size={14} /> : <EyeOff size={14} style={{ color: 'var(--text-muted)' }} />}
                    </button>
                    
                    <button
                      onClick={() => onReorderLayer(layer.id, 'up')}
                      disabled={idx === 0}
                      style={{ background: 'none', border: 'none', color: idx === 0 ? 'var(--text-muted)' : 'var(--text-secondary)', cursor: idx === 0 ? 'default' : 'pointer', padding: '2px' }}
                    >
                      <ChevronUp size={14} />
                    </button>

                    <button
                      onClick={() => onReorderLayer(layer.id, 'down')}
                      disabled={idx === layers.length - 1}
                      style={{ background: 'none', border: 'none', color: idx === layers.length - 1 ? 'var(--text-muted)' : 'var(--text-secondary)', cursor: idx === layers.length - 1 ? 'default' : 'pointer', padding: '2px' }}
                    >
                      <ChevronDown size={14} />
                    </button>

                    {layers.length > 1 && (
                      <button
                        onClick={() => onDeleteLayer(layer.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-red)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Layer Opacity slider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', width: '24px' }}>{Math.round(layer.opacity * 100)}%</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={layer.opacity * 100}
                    onChange={(e) => onUpdateLayerOpacity(layer.id, parseFloat(e.target.value) / 100)}
                    style={{ flexGrow: 1, height: '2px' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
