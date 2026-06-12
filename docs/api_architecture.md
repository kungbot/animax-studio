# API Architecture & Contracts - Animax Studio

Animax Studio uses a hybrid API system:
1. **REST API (HTTP)**: Standard CRUD operations, project file storage, asset marketplace lookups, and triggering long-running AI models.
2. **WebSocket API (WS)**: Real-time broadcast channel for live drawing collaboration.

---

## 1. REST Endpoints (HTTP)

### Authentication
*   **POST** `/api/auth/register`
    *   *Payload*: `{"email": "...", "password": "..."}`
    *   *Returns*: User Token & UID details.
*   **POST** `/api/auth/login`
    *   *Payload*: `{"email": "...", "password": "..."}`
    *   *Returns*: Auth Token.

### Projects Management
*   **GET** `/api/projects`
    *   *Returns*: Array of metadata for all user projects.
*   **POST** `/api/projects`
    *   *Payload*: `{"name": "Stickman Action", "width": 1280, "height": 720, "fps": 12}`
    *   *Returns*: Newly created project metadata.
*   **GET** `/api/projects/:id`
    *   *Returns*: Full project details with metadata.
*   **PUT** `/api/projects/:id`
    *   *Payload*: `{"name": "...", "fps": 24}`
    *   *Returns*: Updated project document.
*   **DELETE** `/api/projects/:id`
    *   *Returns*: `{ "status": "success" }`

### Drawing Frames (Sub-route)
*   **GET** `/api/projects/:id/frames`
    *   *Returns*: Sorted array of frame documents containing layered strokes.
*   **PUT** `/api/projects/:id/frames/:frameId`
    *   *Payload*: `{"layers": [...]}`
    *   *Returns*: `{ "status": "success" }`

### AI Microservices
*   **POST** `/api/ai/background`
    *   *Payload*: `{"prompt": "fantasy forest background, anime style"}`
    *   *Returns*: `{"url": "https://storage.googleapis.com/...png"}`
*   **POST** `/api/ai/inbetween`
    *   *Payload*: `{"frameA": {...}, "frameB": {...}}`
    *   *Returns*: Synthesized intermediate vector `frame` object.
*   **POST** `/api/ai/voice-sync`
    *   *Payload*: `{"text": "Hello world"}`
    *   *Returns*: `{"audioUrl": "...", "syncTimelines": [...]}`

---

## 2. Collaboration WebSockets Protocol

Clients establish a connection to `ws://api.animaxstudio.com/collab` and exchange JSON packets.

### Join Collaboration Room
Clients must send this packet immediately upon connection to subscribe to project drawing channels.
```json
{
  "type": "join",
  "projectId": "proj_8d9g7f2h3j4k",
  "userId": "usr_9j2f8s7g4h2m"
}
```

### Broadcast Drawing Stroke
Fires whenever a user finishes drawing a vector stroke. Receivers immediately draw this stroke onto their canvas.
```json
{
  "type": "stroke",
  "projectId": "proj_8d9g7f2h3j4k",
  "layerId": "layer_character",
  "stroke": {
    "id": "stroke_987",
    "tool": "brush",
    "color": "#ff007f",
    "size": 8,
    "opacity": 0.95,
    "points": [
      { "x": 100, "y": 150 },
      { "x": 105, "y": 155 }
    ]
  }
}
```

### Broadcast Timeline Update
Fires when a user adds/deletes/reorders frames, forcing other animators to update their local timeline slider.
```json
{
  "type": "frame_add",
  "projectId": "proj_8d9g7f2h3j4k",
  "frameIndex": 4,
  "frameId": "frame_901"
}
```
