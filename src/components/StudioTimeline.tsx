import React from 'react';
import { Play, Pause, Plus, Copy, Trash, RotateCcw, Volume2, Mic, Eye } from 'lucide-react';
import type { Frame } from '../types/animation';

interface StudioTimelineProps {
  frames: Frame[];
  currentFrameIndex: number;
  setCurrentFrameIndex: (idx: number) => void;
  onAddFrame: () => void;
  onDuplicateFrame: (idx: number) => void;
  onDeleteFrame: (idx: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  fps: number;
  setFps: (fps: number) => void;
  onionSkinEnabled: boolean;
  setOnionSkinEnabled: (enabled: boolean) => void;
  
  // Audio state
  audioTrackName: string | null;
  onAddAudioTrack: (name: string) => void;
  onRecordAudio: () => void;
}

export const StudioTimeline: React.FC<StudioTimelineProps> = ({
  frames,
  currentFrameIndex,
  setCurrentFrameIndex,
  onAddFrame,
  onDuplicateFrame,
  onDeleteFrame,
  isPlaying,
  setIsPlaying,
  fps,
  setFps,
  onionSkinEnabled,
  setOnionSkinEnabled,
  audioTrackName,
  onAddAudioTrack,
  onRecordAudio,
}) => {
  const triggerAudioMock = () => {
    const audios = ['Explosion_SFX.wav', 'Laser_Shoot.wav', 'Sparkle_Magic.wav', 'Mouth_Syllable_Ah.wav'];
    const randomAudio = audios[Math.floor(Math.random() * audios.length)];
    onAddAudioTrack(randomAudio);
  };

  return (
    <div style={{ height: '220px', width: '100%', borderTop: '1px solid var(--border-light)', backgroundColor: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column' }}>
      
      {/* TIMELINE TOP BAR: Controls & Configurations */}
      <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* Playback Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: isPlaying ? 'var(--bg-tertiary)' : 'var(--accent-pink)',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isPlaying ? 'none' : '0 0 12px var(--accent-pink)',
              transition: 'all 0.15s ease',
            }}
          >
            {isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" style={{ marginLeft: '2px' }} />}
          </button>
          
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentFrameIndex(0);
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-light)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Reset to frame 1"
          >
            <RotateCcw size={14} />
          </button>

          <div style={{ height: '20px', width: '1px', backgroundColor: 'var(--border-light)', margin: '0 8px' }} />

          {/* Onion Skin switch */}
          <button
            onClick={() => setOnionSkinEnabled(!onionSkinEnabled)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: onionSkinEnabled ? 'rgba(20, 184, 166, 0.15)' : 'var(--bg-tertiary)',
              border: onionSkinEnabled ? '1px solid var(--accent-teal)' : '1px solid var(--border-light)',
              color: onionSkinEnabled ? 'var(--accent-teal)' : 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Eye size={13} />
            Onion Skin
          </button>
        </div>

        {/* Info indicators */}
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Frame <strong style={{ color: 'var(--text-primary)' }}>{currentFrameIndex + 1}</strong> of <strong style={{ color: 'var(--text-primary)' }}>{frames.length}</strong>
        </div>

        {/* FPS adjustment */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Speed: <strong style={{ color: 'var(--accent-indigo)' }}>{fps} FPS</strong></span>
          <input
            type="range"
            min="1"
            max="24"
            value={fps}
            onChange={(e) => setFps(parseInt(e.target.value))}
            style={{ width: '100px' }}
          />
        </div>
      </div>

      {/* TIMELINE MIDDLE: Horizontal Frame Stack */}
      <div style={{ flexGrow: 1, display: 'flex', overflowX: 'auto', padding: '16px', gap: '12px', alignItems: 'center', scrollBehavior: 'smooth' }}>
        {frames.map((frame, idx) => {
          const isActive = idx === currentFrameIndex;
          return (
            <div
              key={frame.id}
              onClick={() => setCurrentFrameIndex(idx)}
              style={{
                minWidth: '88px',
                height: '66px',
                borderRadius: '8px',
                border: isActive ? '2px solid var(--accent-indigo)' : '1px solid var(--border-light)',
                backgroundColor: isActive ? 'var(--bg-tertiary)' : 'var(--bg-primary)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '6px',
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.15s ease',
                boxShadow: isActive ? '0 0 10px rgba(99, 102, 241, 0.3)' : 'none',
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 600, color: isActive ? 'var(--accent-indigo)' : 'var(--text-muted)' }}>
                #{idx + 1}
              </span>
              
              {/* Thumbnail contents placeholder (will render strokes dynamically) */}
              <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '28px', height: '2px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px' }} />
              </div>

              {/* Actions on frame */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', opacity: isActive ? 1 : 0, transition: 'opacity 0.15s ease' }} onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onDuplicateFrame(idx)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '1px' }}
                  title="Duplicate Frame"
                >
                  <Copy size={11} />
                </button>
                {frames.length > 1 && (
                  <button
                    onClick={() => onDeleteFrame(idx)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '1px' }}
                    title="Delete Frame"
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-red)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                  >
                    <Trash size={11} />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add Frame Trigger */}
        <button
          onClick={onAddFrame}
          style={{
            minWidth: '60px',
            height: '60px',
            borderRadius: '8px',
            border: '1px dashed var(--border-light)',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-indigo)';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-light)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          title="Insert Blank Frame"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* TIMELINE BOTTOM: Audio Track timeline */}
      <div style={{ height: '44px', borderTop: '1px solid var(--border-light)', backgroundColor: 'var(--bg-primary)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', minWidth: '110px' }}>
          <Volume2 size={13} style={{ color: 'var(--accent-pink)' }} />
          Audio Track
        </div>
        
        {audioTrackName ? (
          <div style={{ flexGrow: 1, height: '24px', backgroundColor: 'rgba(236, 72, 153, 0.08)', border: '1px solid rgba(236, 72, 153, 0.25)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontSize: '12px' }}>
            <span style={{ color: 'var(--accent-pink)', fontWeight: 500 }}>🎵 {audioTrackName}</span>
            <div style={{ display: 'flex', gap: '4px', width: '250px', height: '6px', alignItems: 'center' }}>
              <div style={{ flexGrow: 1, background: 'rgba(236, 72, 153, 0.3)', height: '4px', borderRadius: '2px' }} />
            </div>
            <button 
              onClick={() => onAddAudioTrack('')} 
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '10px' }}
            >
              Remove
            </button>
          </div>
        ) : (
          <div style={{ flexGrow: 1, display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button
              onClick={triggerAudioMock}
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-light)',
                borderRadius: '4px',
                color: 'var(--text-secondary)',
                padding: '4px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Plus size={11} /> Load SFX Library
            </button>
            <button
              onClick={onRecordAudio}
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-light)',
                borderRadius: '4px',
                color: 'var(--text-secondary)',
                padding: '4px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Mic size={11} /> Record Voice
            </button>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>No sound overlays loaded for this storyboard sequence.</span>
          </div>
        )}
      </div>

    </div>
  );
};
