import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, Dimensions } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
// In production, install: npm install react-native-svg react-native-gesture-handler

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface MobileStroke {
  path: string;
  color: string;
  size: number;
}

export default function App() {
  const [currentTool, setCurrentTool] = useState<'pencil' | 'brush' | 'eraser'>('pencil');
  const [currentColor, setCurrentColor] = useState('#8b5cf6');
  const [brushSize, setBrushSize] = useState(6);
  const [frames, setFrames] = useState<MobileStroke[][]>([[]]);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Drawing simulation helper for demo workspace
  const handleAddStroke = () => {
    // Generate a simple path string representation
    const randomY = 150 + Math.random() * 80;
    const newStroke: MobileStroke = {
      path: `M 50 ${randomY} Q 150 ${randomY + 40} 250 ${randomY - 20}`,
      color: currentTool === 'eraser' ? '#121826' : currentColor,
      size: brushSize,
    };
    
    setFrames(prev => prev.map((frame, idx) => {
      if (idx === currentFrameIdx) {
        return [...frame, newStroke];
      }
      return frame;
    }));
  };

  const handleAddFrame = () => {
    setFrames(prev => [...prev, []]);
    setCurrentFrameIdx(prev => prev + 1);
  };

  const handleClearFrame = () => {
    setFrames(prev => prev.map((frame, idx) => idx === currentFrameIdx ? [] : frame));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Header Area */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLogo}>Animax Studio Mobile</Text>
          <Text style={styles.headerSubtitle}>Frame #{currentFrameIdx + 1} of {frames.length}</Text>
        </View>
        <TouchableOpacity style={styles.exportButton}>
          <Text style={styles.exportText}>Share</Text>
        </TouchableOpacity>
      </View>

      {/* 2. Drawing Workspace Canvas */}
      <View style={styles.canvasContainer}>
        {/* Render Onion Skin (Previous frame in red if exists) */}
        {currentFrameIdx > 0 && (
          <View style={[StyleSheet.absoluteFill, { opacity: 0.25 }]}>
            <Svg width="100%" height="100%" viewBox="0 0 300 300">
              {frames[currentFrameIdx - 1].map((stroke, index) => (
                <Path
                  key={`onion-${index}`}
                  d={stroke.path}
                  stroke="#ef4444"
                  strokeWidth={stroke.size}
                  fill="none"
                  strokeLinecap="round"
                />
              ))}
            </Svg>
          </View>
        )}

        {/* Current Drawing Canvas */}
        <Svg width="100%" height="100%" viewBox="0 0 300 300">
          <Rect width="100%" height="100%" fill="transparent" />
          {frames[currentFrameIdx].map((stroke, index) => (
            <Path
              key={`stroke-${index}`}
              d={stroke.path}
              stroke={stroke.color}
              strokeWidth={stroke.size}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </Svg>
      </View>

      {/* Simulation drawing trigger */}
      <TouchableOpacity style={styles.drawTrigger} onPress={handleAddStroke}>
        <Text style={styles.drawTriggerText}>✍️ Tap to Draw Vector Stroke</Text>
      </TouchableOpacity>

      {/* 3. Toolbar settings */}
      <View style={styles.toolbar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarScroll}>
          {/* Tool choices */}
          {['pencil', 'brush', 'eraser'].map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setCurrentTool(t as any)}
              style={[styles.toolBtn, currentTool === t && styles.activeToolBtn]}
            >
              <Text style={styles.toolBtnText}>{t.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}

          {/* Color picks */}
          {['#ffffff', '#ef4444', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'].map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCurrentColor(c)}
              style={[styles.colorBubble, { backgroundColor: c }, currentColor === c && styles.activeColorBubble]}
            />
          ))}
        </ScrollView>
      </View>

      {/* 4. Bottom Frame timeline */}
      <View style={styles.timeline}>
        <View style={styles.timelineControls}>
          <TouchableOpacity onPress={() => setIsPlaying(!isPlaying)} style={styles.playButton}>
            <Text style={styles.playText}>{isPlaying ? '⏸️ PAUSE' : '▶️ PLAY'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleAddFrame} style={styles.addButton}>
            <Text style={styles.addText}>➕ Add Frame</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleClearFrame} style={styles.clearButton}>
            <Text style={styles.clearText}>🗑️ Clear</Text>
          </TouchableOpacity>
        </View>

        {/* Frames scrollbar */}
        <ScrollView horizontal contentContainerStyle={styles.frameScroll}>
          {frames.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setCurrentFrameIdx(idx)}
              style={[styles.frameTile, idx === currentFrameIdx && styles.activeFrameTile]}
            >
              <Text style={styles.frameTileText}>#{idx + 1}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090d16',
  },
  header: {
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerLogo: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
  },
  exportButton: {
    backgroundColor: '#ec4899',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  exportText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: '#121826',
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawTrigger: {
    alignSelf: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: '#6366f1',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  drawTriggerText: {
    color: '#8b5cf6',
    fontSize: 12,
    fontWeight: 'bold',
  },
  toolbar: {
    height: 50,
    backgroundColor: '#121826',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  toolbarScroll: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  toolBtn: {
    backgroundColor: '#1b2336',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  activeToolBtn: {
    backgroundColor: '#6366f1',
  },
  toolBtnText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },
  colorBubble: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginLeft: 6,
  },
  activeColorBubble: {
    borderWidth: 2,
    borderColor: 'white',
  },
  timeline: {
    height: 120,
    backgroundColor: '#121826',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 8,
  },
  timelineControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  playButton: {
    backgroundColor: '#1b2336',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  playText: {
    color: 'white',
    fontSize: 11,
  },
  addButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  addText: {
    color: 'white',
    fontSize: 11,
  },
  clearButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  clearText: {
    color: '#ef4444',
    fontSize: 11,
  },
  frameScroll: {
    paddingHorizontal: 16,
    height: 60,
    alignItems: 'center',
  },
  frameTile: {
    width: 50,
    height: 40,
    backgroundColor: '#090d16',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginRight: 8,
  },
  activeFrameTile: {
    borderColor: '#6366f1',
    borderWidth: 2,
  },
  frameTileText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
