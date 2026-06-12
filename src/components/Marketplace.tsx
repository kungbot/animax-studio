import React, { useState } from 'react';
import { ShoppingBag, Star, Download, Coins } from 'lucide-react';

interface Asset {
  id: string;
  name: string;
  category: 'brush' | 'sound' | 'template';
  description: string;
  cost: number;
  rating: number;
  unlocked: boolean;
}

interface MarketplaceProps {
  credits: number;
  onUnlockAsset: (cost: number, assetId: string) => void;
  unlockedAssets: string[];
}

export const Marketplace: React.FC<MarketplaceProps> = ({
  credits,
  onUnlockAsset,
  unlockedAssets,
}) => {
  const [filter, setFilter] = useState<'all' | 'brush' | 'sound' | 'template'>('all');

  const assetsList: Asset[] = [
    { id: 'm-brush-charcoal', name: 'Charcoal Sketch Brush', category: 'brush', description: 'Realistic dynamic textured charcoal strokes for outlines.', cost: 40, rating: 4.9, unlocked: unlockedAssets.includes('m-brush-charcoal') },
    { id: 'm-brush-watercolor', name: 'Watercolor Blend Shader', category: 'brush', description: 'Flowy bleeding watercolor brush simulating wash textures.', cost: 60, rating: 4.8, unlocked: unlockedAssets.includes('m-brush-watercolor') },
    { id: 'm-sound-fx', name: 'Sci-Fi Action Sound Pack', category: 'sound', description: '25 high-quality lasers, sparks, teleports, and powerups.', cost: 80, rating: 4.7, unlocked: unlockedAssets.includes('m-sound-fx') },
    { id: 'm-sound-ambient', name: 'Cyber Ambient Synth Loop', category: 'sound', description: 'Seamless background looping pads for futuristic scenes.', cost: 50, rating: 4.6, unlocked: unlockedAssets.includes('m-sound-ambient') },
    { id: 'm-tmpl-cyber', name: 'Cyberpunk Skyline Template', category: 'template', description: 'Fully layered sky, stars, and animated neon city vector layers.', cost: 120, rating: 5.0, unlocked: unlockedAssets.includes('m-tmpl-cyber') },
    { id: 'm-tmpl-chibi', name: 'Chibi Idle Walk Cycle', category: 'template', description: 'Pre-animated keyframes of a cute chibi walking, ready to modify.', cost: 100, rating: 4.9, unlocked: unlockedAssets.includes('m-tmpl-chibi') },
  ];

  const filteredAssets = filter === 'all' ? assetsList : assetsList.filter(a => a.category === filter);

  return (
    <div className="fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', height: 'calc(100vh - 70px)', overflowY: 'auto' }}>
      
      {/* Header Panel */}
      <div className="glass-panel" style={{ borderRadius: '16px', padding: '28px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.05) 100%)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag style={{ color: 'var(--accent-purple)' }} />
            Asset Marketplace
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Expand your toolbox with professional-grade templates, immersive sound fx, and custom brushes.</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Current Balance</span>
            <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Coins size={18} />
              {credits} Cr
            </span>
          </div>
        </div>
      </div>

      {/* Category selector */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
        {[
          { id: 'all', label: 'All Catalog' },
          { id: 'brush', label: 'Art Brushes' },
          { id: 'sound', label: 'Sound FX' },
          { id: 'template', label: 'Bones & Templates' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id as any)}
            style={{
              padding: '8px 16px',
              backgroundColor: filter === cat.id ? 'var(--accent-purple)' : 'var(--bg-secondary)',
              border: filter === cat.id ? '1px solid var(--accent-purple)' : '1px solid var(--border-light)',
              color: 'white',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Asset Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
        {filteredAssets.map((asset) => (
          <div
            key={asset.id}
            className="glass-panel"
            style={{
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '1px solid var(--border-light)',
              height: '200px',
              transition: 'transform 0.2s ease, border-color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'var(--border-light)';
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--accent-purple)', fontWeight: 700, backgroundColor: 'rgba(139, 92, 246, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                  {asset.category}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--accent-amber)', fontSize: '12px', fontWeight: 600 }}>
                  <Star size={12} fill="var(--accent-amber)" />
                  {asset.rating}
                </div>
              </div>
              
              <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '6px' }}>{asset.name}</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{asset.description}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '15px', fontWeight: 700, color: 'var(--accent-amber)' }}>
                <Coins size={14} />
                {asset.cost} Cr
              </div>

              {asset.unlocked ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--accent-teal)', fontWeight: 600 }}>
                  <Download size={14} />
                  Unlocked
                </div>
              ) : (
                <button
                  onClick={() => onUnlockAsset(asset.cost, asset.id)}
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-light)',
                    color: 'white',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent-purple)';
                    e.currentTarget.style.borderColor = 'var(--accent-purple)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                    e.currentTarget.style.borderColor = 'var(--border-light)';
                  }}
                >
                  Unlock Asset
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
