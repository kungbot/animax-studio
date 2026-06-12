# Firebase Database Schema (Firestore) - Animax Studio

To support infinite layers, vector drawing strokes, and real-time collaboration, the database schema divides projects and frame-by-frame drawings. Since storing all frames in a single project document will hit the **Firestore 1MB document limit** for long animations, frames are stored in a subcollection under the project.

---

## Collections

### 1. `/users`
Stores user profile information, subscription status, and AI credits ledger.
```json
{
  "uid": "usr_9j2f8s7g4h2m",
  "email": "user@example.com",
  "displayName": "Animator Pro",
  "createdAt": "2026-06-12T17:15:30.000Z",
  "subscription": {
    "plan": "premium",
    "status": "active",
    "expiresAt": "2027-06-12T17:15:30.000Z"
  },
  "credits": {
    "balance": 120,
    "lastRefilled": "2026-06-12T00:00:00.000Z"
  }
}
```

### 2. `/projects`
Metadata of the animation projects.
```json
{
  "id": "proj_8d9g7f2h3j4k",
  "userId": "usr_9j2f8s7g4h2m",
  "name": "Stickman Backflip",
  "fps": 12,
  "width": 1280,
  "height": 720,
  "frameCount": 24,
  "createdAt": "2026-06-12T17:15:30.000Z",
  "updatedAt": "2026-06-12T17:18:45.000Z",
  "thumbnailUrl": "https://storage.googleapis.com/animax-studio/thumbnails/proj_8d9g7f2h3j4k.png",
  "collaborators": [
    "usr_9j2f8s7g4h2m",
    "usr_2k9s8f7d6a5g"
  ]
}
```

### 3. `/projects/{projectId}/frames` (Subcollection)
The individual drawing frames. Each frame document holds its layers and drawing strokes.
```json
{
  "id": "frame_001",
  "index": 0,
  "layers": [
    {
      "id": "layer_background",
      "name": "Background",
      "opacity": 0.85,
      "visible": true,
      "strokes": [
        {
          "id": "stroke_001",
          "tool": "shape",
          "shapeType": "rect",
          "color": "#1e1b4b",
          "size": 5,
          "opacity": 0.9,
          "points": [
            { "x": 0, "y": 350 },
            { "x": 800, "y": 600 }
          ]
        }
      ]
    },
    {
      "id": "layer_character",
      "name": "Stickman Ninja",
      "opacity": 1.0,
      "visible": true,
      "strokes": [
        {
          "id": "stroke_002",
          "tool": "pencil",
          "color": "#ffffff",
          "size": 6,
          "opacity": 1.0,
          "points": [
            { "x": 350, "y": 240 },
            { "x": 352, "y": 245 },
            { "x": 358, "y": 260 }
          ]
        }
      ]
    }
  ],
  "updatedAt": "2026-06-12T17:18:45.000Z"
}
```

### 4. `/marketplace`
Listings of custom assets, brushes, and pre-built templates available to unlock.
```json
{
  "id": "m-brush-charcoal",
  "name": "Charcoal Sketch Brush",
  "category": "brush",
  "description": "Realistic dynamic textured charcoal strokes for outlines.",
  "cost": 40,
  "rating": 4.9,
  "imageUrl": "https://storage.googleapis.com/animax-studio/marketplace/brush_charcoal.png"
}
```

### 5. `/projects/{projectId}/collaborations`
Log tracking real-time collaboration updates or chats.
```json
{
  "id": "collab_log_001",
  "userId": "usr_2k9s8f7d6a5g",
  "action": "added_frame",
  "details": "Inserted frame at index 4",
  "timestamp": "2026-06-12T17:18:00.000Z"
}
```
