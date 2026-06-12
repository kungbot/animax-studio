import { useState, useEffect } from 'react';
import { Film, ShoppingBag, Folder, Coins, Download, Loader2, ArrowLeft } from 'lucide-react';
import type { Project, Frame, Stroke, Layer } from './types/animation';
import { ProjectGallery } from './components/ProjectGallery';
import { StudioSidebar } from './components/StudioSidebar';
import { StudioWorkspace } from './components/StudioWorkspace';
import { StudioTimeline } from './components/StudioTimeline';
import { AIPanel } from './components/AIPanel';
import { Marketplace } from './components/Marketplace';

// Helper: create simple vector circle for bouncing ball demo
const createBallFrame = (y: number, scaleY: number = 1): Frame => {
  const frameId = `frame-${Math.random().toString(36).substring(2, 7)}`;
  const layerId = `layer-${Math.random().toString(36).substring(2, 7)}`;
  const strokeId = `stroke-${Math.random().toString(36).substring(2, 7)}`;
  return {
    id: frameId,
    layers: [
      {
        id: layerId,
        name: 'Ball Vector',
        opacity: 1,
        visible: true,
        strokes: [
          {
            id: strokeId,
            tool: 'shape',
            shapeType: 'circle',
            color: '#8b5cf6', // Violet ball
            size: 5,
            opacity: 1,
            points: [{ x: 300, y: y }, { x: 300 + 35, y: y + (35 * scaleY) }]
          }
        ]
      }
    ]
  };
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'projects' | 'editor' | 'ai' | 'marketplace'>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [credits, setCredits] = useState(120);
  const [unlockedAssets, setUnlockedAssets] = useState<string[]>([]);
  
  // Brush & Tool state
  const [tool, setTool] = useState<'pencil' | 'brush' | 'eraser' | 'bucket' | 'shape'>('pencil');
  const [shapeType, setShapeType] = useState<'line' | 'rect' | 'circle'>('line');
  const [color, setColor] = useState('#8b5cf6');
  const [brushSize, setBrushSize] = useState(8);
  const [brushOpacity, setBrushOpacity] = useState(1.0);
  const [activeLayerId, setActiveLayerId] = useState<string>('');
  const [onionSkinEnabled, setOnionSkinEnabled] = useState(true);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [fps, setFps] = useState(12);
  const [audioTrack, setAudioTrack] = useState<string | null>(null);

  // Export State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'gif' | 'mp4' | 'png'>('mp4');
  const [exportResolution, setExportResolution] = useState<'1080p' | '4k'>('1080p');
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Initialize demo animation project
  useEffect(() => {
    const pId = 'demo-bouncing-ball';
    const ballProject: Project = {
      id: pId,
      name: 'Stick Bouncing Ball Demo',
      fps: 12,
      width: 600,
      height: 400,
      frames: [
        createBallFrame(100, 1.0),
        createBallFrame(160, 1.0),
        createBallFrame(230, 1.0),
        createBallFrame(320, 0.7), // squashed
        createBallFrame(230, 1.1), // stretched
        createBallFrame(140, 1.0),
      ],
      currentFrameIndex: 0,
      createdAt: new Date().toLocaleDateString(),
    };
    setProjects([ballProject]);
  }, []);

  const activeProject = projects.find(p => p.id === currentProjectId);
  const currentFrame = activeProject?.frames[activeProject.currentFrameIndex];
  
  // Setup active layer ID when changing frames/projects
  useEffect(() => {
    if (currentFrame && !activeLayerId) {
      setActiveLayerId(currentFrame.layers[0].id);
    }
  }, [currentFrame, activeLayerId]);

  // Animation playback cycle handler
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && activeProject) {
      interval = setInterval(() => {
        setProjects(prev => prev.map(p => {
          if (p.id === currentProjectId) {
            const nextIdx = (p.currentFrameIndex + 1) % p.frames.length;
            return { ...p, currentFrameIndex: nextIdx };
          }
          return p;
        }));
      }, 1000 / fps);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentProjectId, fps, activeProject?.frames.length]);

  // Project managers
  const handleCreateProject = (name: string, width: number, height: number, initialFps: number) => {
    const layerId = `layer-${Date.now()}`;
    const frameId = `frame-${Date.now()}`;
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name,
      fps: initialFps,
      width,
      height,
      frames: [
        {
          id: frameId,
          layers: [
            { id: layerId, name: 'Background Base', opacity: 1, visible: true, strokes: [] }
          ]
        }
      ],
      currentFrameIndex: 0,
      createdAt: new Date().toLocaleDateString(),
    };
    setProjects(prev => [newProject, ...prev]);
    setCurrentProjectId(newProject.id);
    setActiveLayerId(layerId);
    setActiveTab('editor');
  };

  const handleSelectProject = (projectId: string) => {
    setCurrentProjectId(projectId);
    const proj = projects.find(p => p.id === projectId);
    if (proj && proj.frames.length > 0) {
      setFps(proj.fps);
      setActiveLayerId(proj.frames[proj.currentFrameIndex].layers[0].id);
    }
    setActiveTab('editor');
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    if (currentProjectId === projectId) {
      setCurrentProjectId(null);
    }
  };

  const handleDuplicateProject = (projectId: string) => {
    const source = projects.find(p => p.id === projectId);
    if (!source) return;
    const duplicate: Project = {
      ...source,
      id: `project-dup-${Date.now()}`,
      name: `${source.name} (Copy)`,
      createdAt: new Date().toLocaleDateString(),
    };
    setProjects(prev => [duplicate, ...prev]);
  };

  // Canvas Stroke Updates
  const handleUpdateStrokes = (strokes: Stroke[]) => {
    if (!currentProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        const updatedFrames = p.frames.map((f, fIdx) => {
          if (fIdx === p.currentFrameIndex) {
            const updatedLayers = f.layers.map(l => {
              if (l.id === activeLayerId) {
                return { ...l, strokes };
              }
              return l;
            });
            return { ...f, layers: updatedLayers };
          }
          return f;
        });
        return { ...p, frames: updatedFrames };
      }
      return p;
    }));
  };

  // Add AI generated strokes
  const handleAddAIStrokes = (aiStrokes: Stroke[]) => {
    if (!currentProjectId || !currentFrame) return;
    const activeLayer = currentFrame.layers.find(l => l.id === activeLayerId);
    if (!activeLayer) return;
    handleUpdateStrokes([...activeLayer.strokes, ...aiStrokes]);
  };

  // Insert AI generated In-Between Frame
  const handleAddInbetweenFrame = (interpolatedFrame: Frame) => {
    if (!currentProjectId || !activeProject) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        const nextIdx = p.currentFrameIndex + 1;
        const updatedFrames = [...p.frames];
        updatedFrames.splice(nextIdx, 0, interpolatedFrame);
        return { ...p, frames: updatedFrames, currentFrameIndex: nextIdx };
      }
      return p;
    }));
  };

  // Frame addition in timeline
  const handleAddFrame = () => {
    if (!currentProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        const baseLayerId = `layer-${Date.now()}`;
        const newFrame: Frame = {
          id: `frame-${Date.now()}`,
          layers: [
            { id: baseLayerId, name: 'Layer 1', opacity: 1, visible: true, strokes: [] }
          ]
        };
        const nextFrames = [...p.frames];
        nextFrames.splice(p.currentFrameIndex + 1, 0, newFrame);
        return { ...p, frames: nextFrames, currentFrameIndex: p.currentFrameIndex + 1 };
      }
      return p;
    }));
  };

  const handleDuplicateFrame = (idx: number) => {
    if (!currentProjectId || !activeProject) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        const sourceFrame = p.frames[idx];
        const duplicatedFrame: Frame = {
          id: `frame-dup-${Date.now()}`,
          layers: sourceFrame.layers.map(l => ({
            ...l,
            id: `layer-dup-${Date.now()}-${Math.random()}`,
            strokes: l.strokes.map(s => ({ ...s, id: `stroke-dup-${Date.now()}-${Math.random()}` }))
          }))
        };
        const nextFrames = [...p.frames];
        nextFrames.splice(idx + 1, 0, duplicatedFrame);
        return { ...p, frames: nextFrames, currentFrameIndex: idx + 1 };
      }
      return p;
    }));
  };

  const handleDeleteFrame = (idx: number) => {
    if (!currentProjectId || !activeProject) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        if (p.frames.length <= 1) return p;
        const nextFrames = p.frames.filter((_, fIdx) => fIdx !== idx);
        const newIdx = Math.max(0, p.currentFrameIndex - 1);
        return { ...p, frames: nextFrames, currentFrameIndex: newIdx };
      }
      return p;
    }));
  };

  // Layers controls
  const handleAddLayer = () => {
    if (!currentProjectId || !currentFrame) return;
    const newLayerId = `layer-${Date.now()}`;
    const newLayer: Layer = {
      id: newLayerId,
      name: `Layer ${currentFrame.layers.length + 1}`,
      opacity: 1.0,
      visible: true,
      strokes: []
    };
    
    // Add to all frames in the project to maintain consistency
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        return {
          ...p,
          frames: p.frames.map(f => ({ ...f, layers: [...f.layers, newLayer] }))
        };
      }
      return p;
    }));
    setActiveLayerId(newLayerId);
  };

  const handleDeleteLayer = (layerId: string) => {
    if (!currentProjectId || !currentFrame) return;
    if (currentFrame.layers.length <= 1) return;
    
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        return {
          ...p,
          frames: p.frames.map(f => ({ ...f, layers: f.layers.filter(l => l.id !== layerId) }))
        };
      }
      return p;
    }));
    setActiveLayerId(currentFrame.layers[0].id);
  };

  const handleToggleLayerVisibility = (layerId: string) => {
    if (!currentProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        return {
          ...p,
          frames: p.frames.map(f => ({
            ...f,
            layers: f.layers.map(l => l.id === layerId ? { ...l, visible: !l.visible } : l)
          }))
        };
      }
      return p;
    }));
  };

  const handleUpdateLayerOpacity = (layerId: string, opacity: number) => {
    if (!currentProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        return {
          ...p,
          frames: p.frames.map(f => ({
            ...f,
            layers: f.layers.map(l => l.id === layerId ? { ...l, opacity } : l)
          }))
        };
      }
      return p;
    }));
  };

  const handleReorderLayer = (layerId: string, direction: 'up' | 'down') => {
    if (!currentProjectId || !currentFrame) return;
    const index = currentFrame.layers.findIndex(l => l.id === layerId);
    if (index === -1) return;
    
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= currentFrame.layers.length) return;

    setProjects(prev => prev.map(p => {
      if (p.id === currentProjectId) {
        return {
          ...p,
          frames: p.frames.map(f => {
            const reordered = [...f.layers];
            const [moved] = reordered.splice(index, 1);
            reordered.splice(newIdx, 0, moved);
            return { ...f, layers: reordered };
          })
        };
      }
      return p;
    }));
  };

  // AI Credit & Purchase management
  const handleSpendCredits = (amount: number): boolean => {
    if (credits < amount) {
      alert('Insufficient AI Credits! You can obtain more from the Marketplace.');
      return false;
    }
    setCredits(prev => prev - amount);
    return true;
  };

  const handleUnlockAsset = (cost: number, assetId: string) => {
    if (handleSpendCredits(cost)) {
      setUnlockedAssets(prev => [...prev, assetId]);
    }
  };

  // Simulation export trigger
  const triggerCompilation = () => {
    setExporting(true);
    setExportProgress(10);
    
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setExporting(false);
            setShowExportModal(false);
            alert(`Animation exported successfully in ${exportFormat.toUpperCase()}! File saved to Downloads.`);
          }, 600);
          return 100;
        }
        return prev + 15;
      });
    }, 350);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-primary)' }}>
      
      {/* HEADER LOGO BAR */}
      <header className="glass-panel" style={{ height: '70px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 24px', borderBottom: '1px solid var(--border-light)', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ backgroundColor: 'var(--accent-indigo)', borderRadius: '8px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Film size={22} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '0.02em', background: 'linear-gradient(to right, white, var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Animax Studio
            </h1>
            <span style={{ fontSize: '10px', color: 'var(--accent-pink)', fontWeight: 600, textTransform: 'uppercase' }}>PRO CREATOR</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '6px' }}>
          {[
            { id: 'projects', label: 'Dashboard', icon: Folder },
            { id: 'editor', label: 'Studio Workspace', icon: Film, disabled: !currentProjectId },
            { id: 'marketplace', label: 'Asset Store', icon: ShoppingBag },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                disabled={tab.disabled}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  color: tab.disabled ? 'var(--text-muted)' : isSelected ? 'white' : 'var(--text-secondary)',
                  cursor: tab.disabled ? 'default' : 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={14} style={{ color: isSelected ? 'var(--accent-indigo)' : 'inherit' }} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right side items (Credits tracker + Export buttons) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-light)', padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}>
            <Coins size={14} style={{ color: 'var(--accent-amber)' }} />
            <span>Credits: <strong style={{ color: 'var(--accent-amber)' }}>{credits}</strong></span>
          </div>

          {activeTab === 'editor' && activeProject && (
            <button
              onClick={() => setShowExportModal(true)}
              style={{
                backgroundColor: 'var(--accent-pink)',
                border: 'none',
                color: 'white',
                padding: '8px 18px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 10px rgba(236, 72, 153, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Download size={14} />
              Export
            </button>
          )}
        </div>
      </header>

      {/* RENDER CONTENT PANELS */}
      <div style={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>
        
        {activeTab === 'projects' && (
          <ProjectGallery
            projects={projects}
            credits={credits}
            onCreateProject={handleCreateProject}
            onSelectProject={handleSelectProject}
            onDeleteProject={handleDeleteProject}
            onDuplicateProject={handleDuplicateProject}
          />
        )}

        {activeTab === 'editor' && activeProject && currentFrame && (
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
            
            {/* Project Return Bar */}
            <div style={{ height: '38px', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', padding: '0 20px', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              <button 
                onClick={() => setActiveTab('projects')} 
                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <ArrowLeft size={12} /> Dashboard
              </button>
              <span>/</span>
              <strong style={{ color: 'var(--text-primary)' }}>{activeProject.name}</strong>
            </div>

            {/* Core Workspace Editor Panel */}
            <div style={{ display: 'flex', flexGrow: 1, height: 'calc(100% - 258px)' }}>
              <StudioSidebar
                tool={tool}
                setTool={setTool}
                shapeType={shapeType}
                setShapeType={setShapeType}
                color={color}
                setColor={setColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                brushOpacity={brushOpacity}
                setBrushOpacity={setBrushOpacity}
                
                // Layers
                layers={currentFrame.layers}
                activeLayerId={activeLayerId}
                setActiveLayerId={setActiveLayerId}
                onAddLayer={handleAddLayer}
                onDeleteLayer={handleDeleteLayer}
                onToggleLayerVisibility={handleToggleLayerVisibility}
                onUpdateLayerOpacity={handleUpdateLayerOpacity}
                onReorderLayer={handleReorderLayer}
              />
              
              <StudioWorkspace
                frame={currentFrame}
                previousFrame={activeProject.currentFrameIndex > 0 ? activeProject.frames[activeProject.currentFrameIndex - 1] : undefined}
                nextFrame={activeProject.currentFrameIndex < activeProject.frames.length - 1 ? activeProject.frames[activeProject.currentFrameIndex + 1] : undefined}
                onionSkinEnabled={onionSkinEnabled}
                tool={tool}
                shapeType={shapeType}
                color={color}
                brushSize={brushSize}
                brushOpacity={brushOpacity}
                activeLayerId={activeLayerId}
                onUpdateStrokes={handleUpdateStrokes}
                width={activeProject.width}
                height={activeProject.height}
                onExportPNG={(url) => {
                  const link = document.createElement('a');
                  link.download = `frame-${activeProject.currentFrameIndex + 1}.png`;
                  link.href = url;
                  link.click();
                }}
              />

              <AIPanel
                onAddStrokes={handleAddAIStrokes}
                onAddInbetweenFrame={handleAddInbetweenFrame}
                currentFrame={currentFrame}
                nextFrame={activeProject.frames[activeProject.currentFrameIndex + 1]}
                onAddAudioTrack={(track) => setAudioTrack(track)}
                spendCredits={handleSpendCredits}
              />
            </div>

            {/* Timeline Controls */}
            <StudioTimeline
              frames={activeProject.frames}
              currentFrameIndex={activeProject.currentFrameIndex}
              setCurrentFrameIndex={(idx) => {
                setProjects(prev => prev.map(p => p.id === currentProjectId ? { ...p, currentFrameIndex: idx } : p));
              }}
              onAddFrame={handleAddFrame}
              onDuplicateFrame={handleDuplicateFrame}
              onDeleteFrame={handleDeleteFrame}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              fps={fps}
              setFps={setFps}
              onionSkinEnabled={onionSkinEnabled}
              setOnionSkinEnabled={setOnionSkinEnabled}
              audioTrackName={audioTrack}
              onAddAudioTrack={(name) => setAudioTrack(name)}
              onRecordAudio={() => setAudioTrack('Recorded_Speech.wav')}
            />
          </div>
        )}

        {activeTab === 'marketplace' && (
          <Marketplace
            credits={credits}
            onUnlockAsset={handleUnlockAsset}
            unlockedAssets={unlockedAssets}
          />
        )}

      </div>

      {/* EXPORT COMPILER MODAL */}
      {showExportModal && activeProject && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '480px', borderRadius: '16px', padding: '28px', border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Download size={20} style={{ color: 'var(--accent-pink)' }} />
              Export Animation Project
            </h2>

            {exporting ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', gap: '16px' }}>
                <Loader2 size={36} className="ai-pulse-glow" style={{ color: 'var(--accent-pink)', borderRadius: '50%', padding: '6px', animation: 'spin 1.5s linear infinite' }} />
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Compiling frames vector tracks...</span>
                
                {/* Progress bar container */}
                <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden', marginTop: '10px' }}>
                  <div style={{ width: `${exportProgress}%`, height: '100%', backgroundColor: 'var(--accent-pink)', transition: 'width 0.2s ease' }} />
                </div>
                <span style={{ fontSize: '11px', color: 'var(--accent-pink)', fontWeight: 600 }}>{exportProgress}% Done</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '24px' }}>
                
                {/* Format selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Format Type</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {([
                      { id: 'mp4', label: 'MP4 Video' },
                      { id: 'gif', label: 'Animated GIF' },
                      { id: 'png', label: 'PNG Sequence' },
                    ] as const).map((fmt) => (
                      <button
                        key={fmt.id}
                        onClick={() => setExportFormat(fmt.id)}
                        style={{
                          padding: '10px',
                          backgroundColor: exportFormat === fmt.id ? 'rgba(236, 72, 153, 0.15)' : 'var(--bg-secondary)',
                          border: exportFormat === fmt.id ? '1px solid var(--accent-pink)' : '1px solid var(--border-light)',
                          borderRadius: '8px',
                          color: exportFormat === fmt.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Resolution selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Render Resolution</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {([
                      { id: '1080p', label: 'Full HD (1080p)' },
                      { id: '4k', label: 'Ultra HD (4K)' },
                    ] as const).map((res) => (
                      <button
                        key={res.id}
                        onClick={() => setExportResolution(res.id)}
                        style={{
                          padding: '10px',
                          backgroundColor: exportResolution === res.id ? 'rgba(236, 72, 153, 0.15)' : 'var(--bg-secondary)',
                          border: exportResolution === res.id ? '1px solid var(--accent-pink)' : '1px solid var(--border-light)',
                          borderRadius: '8px',
                          color: exportResolution === res.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {res.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  💡 Animax Studio utilizes high-performance vector compiling algorithms which preserves sharp borders even when exporting up to 4K resolutions.
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                  <button
                    onClick={() => setShowExportModal(false)}
                    style={{ backgroundColor: 'transparent', border: '1px solid var(--border-light)', color: 'var(--text-secondary)', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={triggerCompilation}
                    style={{ backgroundColor: 'var(--accent-pink)', border: 'none', color: 'white', padding: '10px 22px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Start Render
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
