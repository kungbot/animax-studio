const express = require('express');
const router = express.Router();

// Mock Firestore / Database reference.
// In production, initialize admin sdk:
// const admin = require('firebase-admin');
// const db = admin.firestore();

// GET /api/projects - list user projects
router.get('/', async (req, res) => {
  try {
    // Mock database fetch:
    const mockProjects = [
      {
        id: 'demo-bouncing-ball',
        name: 'Bouncing Ball Demo',
        fps: 12,
        width: 600,
        height: 400,
        createdAt: new Date().toLocaleDateString(),
      }
    ];
    res.status(200).json(mockProjects);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch canvas project index', message: err.message });
  }
});

// GET /api/projects/:id - fetch specific project frames & layers
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Find project from database
    res.status(200).json({
      id,
      name: 'Custom Project',
      fps: 12,
      width: 600,
      height: 400,
      frames: []
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load project details', message: err.message });
  }
});

// POST /api/projects - create new project container
router.post('/', async (req, res) => {
  const { name, width, height, fps } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Project name is required' });
  }
  try {
    const newProject = {
      id: `project-${Date.now()}`,
      name,
      width: width || 1280,
      height: height || 720,
      fps: fps || 12,
      frames: [
        {
          id: `frame-${Date.now()}`,
          layers: [{ id: `layer-${Date.now()}`, name: 'Layer 1', opacity: 1, visible: true, strokes: [] }]
        }
      ],
      createdAt: new Date().toISOString()
    };
    // Save to Firestore here
    res.status(201).json(newProject);
  } catch (err) {
    res.status(500).json({ error: 'Failed to initialize project', message: err.message });
  }
});

// PUT /api/projects/:id - update frame/stroke data in project
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { frames, fps, name } = req.body;
  try {
    // Update document in Firestore database:
    // await db.collection('projects').doc(id).update({ frames, fps, name });
    res.status(200).json({ status: 'success', message: 'Project frames updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to synchronize updates', message: err.message });
  }
});

// DELETE /api/projects/:id - remove project
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Delete document:
    // await db.collection('projects').doc(id).delete();
    res.status(200).json({ status: 'success', message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project', message: err.message });
  }
});

module.exports = router;
