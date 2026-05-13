# Agent Browser Streaming Demo

This is a premium, high-performance streaming client for `agent-browser`. It allows you to view the browser viewport in real-time and interact with it using your mouse and keyboard.

## Features

- **Real-time Viewport Streaming**: Consumes JPEG frames via WebSocket.
- **Full Interaction**: Maps mouse clicks, moves, and scrolls to the remote browser.
- **Keyboard Support**: Injects key events and characters.
- **Live Stats**: Monitor FPS, resolution, and connection status.
- **Premium UI**: Dark mode, glassmorphism, and smooth animations.

## How to Use

### 1. Start Agent Browser with Streaming
Run `agent-browser` and specify a port for the stream:

```bash
AGENT_BROWSER_STREAM_PORT=9223 agent-browser open https://google.com
```

### 2. Launch the Demo
You can serve this directory using any static file server. For example, using Python:

```bash
cd agent-browser-demo
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

### 3. Connect
- Enter the WebSocket URL (default is `ws://localhost:9223`).
- Click **Connect Stream**.
- You should see the browser viewport appear!

## Shortcuts
- **Shift + Click**: Maps to Right Click if needed (though standard context menu is disabled on the viewport).
- **Mouse Wheel**: Smooth scrolling in the remote browser.
- **Keyboard**: Type directly into the remote browser.
