import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Film, Sparkles, Folder, Grid, Play } from 'lucide-react';
import type { Project } from '../types/animation';

interface ProjectGalleryProps {
  projects: Project[];
  onCreateProject: (name: string, width: number, height: number, fps: number) => void;
  onSelectProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onDuplicateProject: (projectId: string) => void;
  credits: number;
}

export const ProjectGallery: React.FC<ProjectGalleryProps> = ({
  projects,
  onCreateProject,
  onSelectProject,
  onDeleteProject,
  onDuplicateProject,
  credits,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [fps, setFps] = useState(12);
  const [ratio, setRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');

  const handleCreate = () => {
    if (!newProjectName.trim()) return;
    let w = 1280, h = 720;
    if (ratio === '9:16') {
      w = 720; h = 1280;
    } else if (ratio === '1:1') {
      w = 1000; h = 1000;
    }
    onCreateProject(newProjectName, w, h, fps);
    setNewProjectName('');
    setShowCreateModal(false);
  };

  return (
    <div className="fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', height: 'calc(100vh - 70px)', overflowY: 'auto' }}>
      {/* Upper banner */}
      <div className="glass-panel" style={{ borderRadius: '16px', padding: '32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.05) 100%)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px', background: 'linear-gradient(to right, var(--text-primary), #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Welcome to Animax Studio</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Unleash your creativity with frame-by-frame vector tools and AI-powered animation engines.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn-pulse"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--accent-indigo)', color: 'white', border: 'none', padding: '14px 24px', borderRadius: '10px', fontWeight: 600, fontSize: '15px', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-purple)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-indigo)'}
        >
          <Plus size={18} />
          New Animation Project
        </button>
      </div>

      {/* Stats and Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Folder size={18} style={{ color: 'var(--accent-indigo)' }} />
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>My Canvas Archive ({projects.length})</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-secondary)', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
            <Sparkles size={14} style={{ color: 'var(--accent-amber)' }} />
            <span>AI Balance: <strong>{credits}</strong> credits</span>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px', borderRadius: '16px', textAlign: 'center', border: '1px dashed var(--border-light)' }}>
          <Film size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>No animation sheets yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '400px', marginBottom: '24px' }}>Create your first template project or load a starter kit to begin drawing frame-by-frame.</p>
          <button 
            onClick={() => setShowCreateModal(true)}
            style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-light)', color: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s ease' }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-indigo)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-light)'}
          >
            <Plus size={16} /> New Canvas
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {projects.map((project) => (
            <div 
              key={project.id}
              className="glass-panel" 
              style={{ borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s ease, border-color 0.2s ease', cursor: 'pointer', border: '1px solid var(--border-light)' }}
              onClick={() => onSelectProject(project.id)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'var(--accent-indigo)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--border-light)';
              }}
            >
              {/* Project preview thumbnail */}
              <div 
                className="canvas-checkerboard"
                style={{ height: '160px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', borderBottom: '1px solid var(--border-light)' }}
              >
                {project.thumbnail ? (
                  <img src={project.thumbnail} alt={project.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.1)' }}>
                    <Film size={36} />
                    <span style={{ fontSize: '11px', fontWeight: 600 }}>{project.frames.length} FRAMES</span>
                  </div>
                )}
                <div style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Grid size={11} style={{ color: 'var(--accent-indigo)' }} />
                  <span>{project.width}x{project.height}</span>
                </div>
                {/* Play Button Overlay */}
                <div className="play-overlay" style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(9, 13, 22, 0.4)', opacity: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'opacity 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.opacity = '1'} onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--accent-indigo)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.5)' }}>
                    <Play size={20} fill="white" style={{ marginLeft: '3px' }} />
                  </div>
                </div>
              </div>
              
              {/* Card Meta details */}
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80%' }}>{project.name}</h3>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Duplicate this project?')) onDuplicateProject(project.id);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', padding: '4px', cursor: 'pointer', borderRadius: '4px' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                      title="Duplicate"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Are you sure you want to delete this project?')) onDeleteProject(project.id);
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', padding: '4px', cursor: 'pointer', borderRadius: '4px' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-red)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <span>{project.frames.length} Frame{project.frames.length !== 1 ? 's' : ''}</span>
                  <span style={{ backgroundColor: 'rgba(255,255,255,0.03)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-light)' }}>{project.fps} FPS</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Project Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '480px', borderRadius: '16px', padding: '28px', border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Film size={20} style={{ color: 'var(--accent-indigo)' }} />
              Configure Studio Canvas
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Project Name</label>
                <input 
                  type="text" 
                  value={newProjectName} 
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Cartoon Stickman Walk"
                  style={{ width: '100%', padding: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'white', fontSize: '14px', outline: 'none' }}
                  onFocus={(e) => e.currentTarget.style.borderColor = 'var(--accent-indigo)'}
                  onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-light)'}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Canvas Ratio</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                  {(['16:9', '9:16', '1:1'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRatio(r)}
                      style={{
                        padding: '10px',
                        backgroundColor: ratio === r ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-secondary)',
                        border: ratio === r ? '1px solid var(--accent-indigo)' : '1px solid var(--border-light)',
                        borderRadius: '8px',
                        color: ratio === r ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {r === '16:9' ? 'Landscape (16:9)' : r === '9:16' ? 'Portrait (9:16)' : 'Square (1:1)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Timeline Speed (FPS)</label>
                  <span style={{ fontSize: '13px', color: 'var(--accent-indigo)', fontWeight: 600 }}>{fps} frames per sec</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="24" 
                  value={fps} 
                  onChange={(e) => setFps(parseInt(e.target.value))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                onClick={() => setShowCreateModal(false)}
                style={{ backgroundColor: 'transparent', border: '1px solid var(--border-light)', color: 'var(--text-secondary)', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleCreate}
                style={{ backgroundColor: 'var(--accent-indigo)', border: 'none', color: 'white', padding: '10px 22px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
              >
                Launch Studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
