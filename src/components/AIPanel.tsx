import React, { useState } from 'react';
import { Sparkles, Image, Zap, Paintbrush, Mic, Loader2 } from 'lucide-react';
import type { Stroke, Frame, Point } from '../types/animation';

interface AIPanelProps {
  onAddStrokes: (strokes: Stroke[]) => void;
  onAddInbetweenFrame: (interpolatedFrame: Frame) => void;
  currentFrame: Frame;
  nextFrame?: Frame;
  onAddAudioTrack: (name: string) => void;
  spendCredits: (amount: number) => boolean;
}

export const AIPanel: React.FC<AIPanelProps> = ({
  onAddStrokes,
  onAddInbetweenFrame,
  currentFrame,
  nextFrame,
  onAddAudioTrack,
  spendCredits,
}) => {
  const [activeTab, setActiveTab] = useState<'bg' | 'character' | 'inbetween' | 'voice'>('bg');
  const [bgPrompt, setBgPrompt] = useState('cyberpunk neon street, rainy, anime style');
  const [charPrompt, setCharPrompt] = useState('ninja stickman');
  const [voiceText, setVoiceText] = useState('Welcome to Animax Studio!');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // 1. AI Background Generator: draws abstract scenery
  const generateBackground = () => {
    if (!spendCredits(15)) return;
    setLoading(true);
    setStatusMessage('Rendering neural background layout...');

    setTimeout(() => {
      // Create a background vector pattern (rectangles, stars, mountains)
      const strokes: Stroke[] = [];
      
      // Ground / horizon
      strokes.push({
        id: `ai-bg-ground-${Date.now()}`,
        tool: 'shape',
        shapeType: 'rect',
        color: '#1e1b4b', // Deep indigo
        size: 5,
        opacity: 0.9,
        points: [{ x: 0, y: 350 }, { x: 800, y: 600 }]
      });

      // Neon sky gradients represented as lines
      for (let i = 0; i < 6; i++) {
        strokes.push({
          id: `ai-bg-sky-${i}-${Date.now()}`,
          tool: 'brush',
          color: i % 2 === 0 ? '#4f46e5' : '#db2777', // Indigo & pink lines
          size: 40 - (i * 4),
          opacity: 0.15,
          points: [
            { x: 0, y: 50 + i * 45 },
            { x: 800, y: 60 + i * 45 }
          ]
        });
      }

      // Moon or Neon Sign
      strokes.push({
        id: `ai-bg-sun-${Date.now()}`,
        tool: 'shape',
        shapeType: 'circle',
        color: '#f43f5e', // Rose neon sun
        size: 4,
        opacity: 0.7,
        points: [{ x: 400, y: 180 }, { x: 490, y: 270 }]
      });

      onAddStrokes(strokes);
      setLoading(false);
      setStatusMessage('');
    }, 1800);
  };

  // 2. AI Character Creator: generates a stick ninja or simple robot
  const generateCharacter = () => {
    if (!spendCredits(20)) return;
    setLoading(true);
    setStatusMessage('Synthesizing character vector bones...');

    setTimeout(() => {
      const strokes: Stroke[] = [];
      const cx = 350; // Center X
      const cy = 240; // Center Y

      if (charPrompt.toLowerCase().includes('ninja')) {
        // Ninja stickman
        // Head
        strokes.push({
          id: `char-head-${Date.now()}`,
          tool: 'shape',
          shapeType: 'circle',
          color: '#ffffff',
          size: 6,
          opacity: 1,
          points: [{ x: cx, y: cy }, { x: cx + 25, y: cy + 25 }]
        });
        // Body / Spine
        strokes.push({
          id: `char-spine-${Date.now()}`,
          tool: 'pencil',
          color: '#ffffff',
          size: 6,
          opacity: 1,
          points: [{ x: cx + 12, y: cy + 25 }, { x: cx + 12, y: cy + 90 }]
        });
        // Arms
        strokes.push({
          id: `char-larm-${Date.now()}`,
          tool: 'pencil',
          color: '#ffffff',
          size: 5,
          opacity: 1,
          points: [{ x: cx + 12, y: cy + 40 }, { x: cx - 20, y: cy + 60 }]
        });
        strokes.push({
          id: `char-rarm-${Date.now()}`,
          tool: 'pencil',
          color: '#ffffff',
          size: 5,
          opacity: 1,
          points: [{ x: cx + 12, y: cy + 40 }, { x: cx + 45, y: cy + 30 }]
        });
        // Legs
        strokes.push({
          id: `char-lleg-${Date.now()}`,
          tool: 'pencil',
          color: '#ffffff',
          size: 5,
          opacity: 1,
          points: [{ x: cx + 12, y: cy + 90 }, { x: cx - 10, y: cy + 140 }]
        });
        strokes.push({
          id: `char-rleg-${Date.now()}`,
          tool: 'pencil',
          color: '#ffffff',
          size: 5,
          opacity: 1,
          points: [{ x: cx + 12, y: cy + 90 }, { x: cx + 30, y: cy + 140 }]
        });
        // Red bandana tails
        strokes.push({
          id: `char-bandana-${Date.now()}`,
          tool: 'brush',
          color: '#ef4444',
          size: 4,
          opacity: 1,
          points: [
            { x: cx - 5, y: cy + 12 },
            { x: cx - 25, y: cy + 10 },
            { x: cx - 35, y: cy + 22 }
          ]
        });
      } else {
        // Default robot / boxy character
        strokes.push({
          id: `char-robot-head-${Date.now()}`,
          tool: 'shape',
          shapeType: 'rect',
          color: '#a855f7',
          size: 4,
          opacity: 1,
          points: [{ x: cx - 20, y: cy - 20 }, { x: cx + 20, y: cy + 20 }]
        });
        strokes.push({
          id: `char-robot-body-${Date.now()}`,
          tool: 'shape',
          shapeType: 'rect',
          color: '#6366f1',
          size: 4,
          opacity: 1,
          points: [{ x: cx - 30, y: cy + 25 }, { x: cx + 30, y: cy + 85 }]
        });
      }

      onAddStrokes(strokes);
      setLoading(false);
      setStatusMessage('');
    }, 1500);
  };

  // 3. AI In-Betweening: Interpolates points between current frame and next frame
  const generateInbetween = () => {
    if (!nextFrame) {
      alert('You need a NEXT frame in order to run AI In-Between interpolation!');
      return;
    }
    if (!spendCredits(25)) return;
    setLoading(true);
    setStatusMessage('Analyzing keyframe vector structures...');

    setTimeout(() => {
      // Loop through strokes in current frame's first layer, and next frame's first layer
      const layerA = currentFrame.layers[0];
      const layerB = nextFrame.layers[0];
      
      const newStrokes: Stroke[] = [];
      
      const maxStrokes = Math.min(layerA.strokes.length, layerB.strokes.length);
      for (let i = 0; i < maxStrokes; i++) {
        const strokeA = layerA.strokes[i];
        const strokeB = layerB.strokes[i];
        
        if (strokeA.tool === strokeB.tool) {
          const interpolatedPoints: Point[] = [];
          const pointCount = Math.min(strokeA.points.length, strokeB.points.length);
          
          for (let p = 0; p < pointCount; p++) {
            const ptA = strokeA.points[p];
            const ptB = strokeB.points[p];
            interpolatedPoints.push({
              x: (ptA.x + ptB.x) / 2,
              y: (ptA.y + ptB.y) / 2
            });
          }
          
          newStrokes.push({
            ...strokeA,
            id: `inbetween-stroke-${i}-${Date.now()}`,
            points: interpolatedPoints
          });
        }
      }

      const interpolatedFrame: Frame = {
        id: `frame-inbetween-${Date.now()}`,
        layers: [
          {
            id: `layer-inbetween-${Date.now()}`,
            name: 'Layer 1',
            opacity: 1,
            visible: true,
            strokes: newStrokes.length > 0 ? newStrokes : [...layerA.strokes]
          }
        ]
      };

      onAddInbetweenFrame(interpolatedFrame);
      setLoading(false);
      setStatusMessage('');
    }, 2000);
  };

  // 4. AI Voice & Lip Sync: mock voice recording, generates lip frames
  const runVoiceLipSync = () => {
    if (!voiceText.trim()) return;
    if (!spendCredits(30)) return;
    setLoading(true);
    setStatusMessage('Generating natural vocal track & lip-shapes...');

    setTimeout(() => {
      onAddAudioTrack(`AI_Speech_${Date.now().toString().slice(-4)}.wav`);
      
      // Auto-draw mouth shapes in sequence of next frames
      const mouthStrokes: Stroke[] = [
        {
          id: `mouth-ah-${Date.now()}`,
          tool: 'shape',
          shapeType: 'circle',
          color: '#f43f5e',
          size: 4,
          opacity: 1,
          points: [{ x: 345, y: 280 }, { x: 365, y: 300 }]
        }
      ];
      onAddStrokes(mouthStrokes);
      
      setLoading(false);
      setStatusMessage('');
    }, 2200);
  };

  return (
    <div className="glass-panel" style={{ width: '300px', height: '100%', borderLeft: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '20px 20px 10px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sparkles size={18} style={{ color: 'var(--accent-purple)' }} />
        <h3 style={{ fontSize: '15px', fontWeight: 700 }}>AI Creative Assistant</h3>
      </div>

      {/* Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid var(--border-light)' }}>
        {[
          { id: 'bg', label: 'Sky/BG', icon: Image },
          { id: 'character', label: 'Character', icon: Paintbrush },
          { id: 'inbetween', label: 'In-Between', icon: Zap },
          { id: 'voice', label: 'Lip-Sync', icon: Mic },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '10px 4px',
                backgroundColor: isActive ? 'rgba(139, 92, 246, 0.08)' : 'transparent',
                border: 'none',
                borderBottom: isActive ? '2px solid var(--accent-purple)' : '2px solid transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={12} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div style={{ flexGrow: 1, padding: '20px', overflowY: 'auto' }}>
        {loading ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '12px' }}>
            <Loader2 size={32} className="ai-pulse-glow" style={{ color: 'var(--accent-purple)', borderRadius: '50%', padding: '6px', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{statusMessage}</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
            
            {/* Background generator panel */}
            {activeTab === 'bg' && (
              <div className="fade-in">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Create Scene Backdrop</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '6px 0 12px 0' }}>Generates vector-aligned scenic paths & shapes based on your environment prompt.</p>
                <textarea
                  value={bgPrompt}
                  onChange={(e) => setBgPrompt(e.target.value)}
                  style={{ width: '100%', height: '80px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'white', padding: '10px', fontSize: '12px', resize: 'none', outline: 'none', marginBottom: '16px' }}
                />
                <button
                  onClick={generateBackground}
                  className="ai-pulse-glow"
                  style={{ width: '100%', backgroundColor: 'var(--accent-purple)', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Sparkles size={14} />
                  Generate Sky (15 Cr)
                </button>
              </div>
            )}

            {/* Character creator panel */}
            {activeTab === 'character' && (
              <div className="fade-in">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Vector Character Spawner</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '6px 0 12px 0' }}>Injects full bone-rigged vector characters onto the active canvas layer.</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {['ninja stickman', 'boxy robot'].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setCharPrompt(preset)}
                      style={{
                        padding: '8px',
                        backgroundColor: charPrompt === preset ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-primary)',
                        border: charPrompt === preset ? '1px solid var(--accent-indigo)' : '1px solid var(--border-light)',
                        borderRadius: '6px',
                        color: 'white',
                        fontSize: '12px',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      🤖 {preset.toUpperCase()}
                    </button>
                  ))}
                </div>

                <button
                  onClick={generateCharacter}
                  className="ai-pulse-glow"
                  style={{ width: '100%', backgroundColor: 'var(--accent-purple)', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Sparkles size={14} />
                  Spawn Vector (20 Cr)
                </button>
              </div>
            )}

            {/* In-Betweening generator panel */}
            {activeTab === 'inbetween' && (
              <div className="fade-in">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Vector Interpolator</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '6px 0 12px 0' }}>Computes mathematical midpoints between current and next frames to insert smooth animation links.</p>
                
                <div className="glass-panel" style={{ padding: '10px', borderRadius: '6px', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>Frame A: #{currentFrame.id.slice(-4)} ({currentFrame.layers[0].strokes.length} strokes)</div>
                  <div>Frame B: {nextFrame ? `#${nextFrame.id.slice(-4)} (${nextFrame.layers[0].strokes.length} strokes)` : 'None (Add next frame first)'}</div>
                </div>

                <button
                  onClick={generateInbetween}
                  disabled={!nextFrame}
                  className="ai-pulse-glow"
                  style={{
                    width: '100%',
                    backgroundColor: nextFrame ? 'var(--accent-purple)' : 'var(--bg-tertiary)',
                    border: 'none',
                    color: nextFrame ? 'white' : 'var(--text-muted)',
                    padding: '10px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: nextFrame ? 'pointer' : 'default',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Zap size={14} />
                  Interpolate Frame (25 Cr)
                </button>
              </div>
            )}

            {/* Voice & Lip Sync panel */}
            {activeTab === 'voice' && (
              <div className="fade-in">
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>AI Vocalizer & Sync</span>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '6px 0 12px 0' }}>Synthesizes vocal audio track and projects lip-shaped vectors corresponding to phonemes.</p>
                <input
                  type="text"
                  value={voiceText}
                  onChange={(e) => setVoiceText(e.target.value)}
                  style={{ width: '100%', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'white', padding: '10px', fontSize: '12px', outline: 'none', marginBottom: '16px' }}
                />
                <button
                  onClick={runVoiceLipSync}
                  className="ai-pulse-glow"
                  style={{ width: '100%', backgroundColor: 'var(--accent-purple)', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Mic size={14} />
                  Sync Voice Speech (30 Cr)
                </button>
              </div>
            )}

          </div>
        )}
      </div>
      
      {/* Spin style keyframe injector */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
