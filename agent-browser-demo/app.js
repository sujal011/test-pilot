let socket = null;
const streamFrame = document.getElementById('stream-frame');
const interactionLayer = document.getElementById('interaction-layer');
const connectBtn = document.getElementById('connect-btn');
const wsUrlInput = document.getElementById('ws-url');
const logContainer = document.getElementById('log');
const connectionDot = document.getElementById('connection-dot');
const connectionText = document.getElementById('connection-text');

// Stats elements
const statFps = document.getElementById('stat-fps');
const statLatency = document.getElementById('stat-latency');
const statRes = document.getElementById('stat-res');

let frameCount = 0;
let lastFpsUpdate = Date.now();
let lastFrameTime = null;
let currentMetadata = null;

function log(msg) {
  const div = document.createElement('div');
  div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logContainer.appendChild(div);
  logContainer.scrollTop = logContainer.scrollHeight;
}

function connect() {
  if (socket) {
    socket.close();
  }

  const url = wsUrlInput.value;
  log(`Connecting to ${url}...`);
  
  socket = new WebSocket(url);
  socket.binaryType = 'arraybuffer';

  socket.onopen = () => {
    log('Connected to stream server');
    connectBtn.textContent = 'Disconnect';
    connectBtn.classList.replace('btn-primary', 'btn-secondary');
    connectionDot.classList.replace('disconnected', 'connected');
    connectionText.textContent = 'Connected';
  };

  socket.onclose = () => {
    log('Disconnected from stream server');
    connectBtn.textContent = 'Connect Stream';
    connectBtn.classList.replace('btn-secondary', 'btn-primary');
    connectionDot.classList.replace('connected', 'disconnected');
    connectionText.textContent = 'Disconnected';
    socket = null;
  };

  socket.onerror = (err) => {
    log('WebSocket Error: ' + err.message);
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'frame') {
      handleFrame(data);
    } else if (data.type === 'status') {
      handleStatus(data);
    }
  };
}

function handleFrame(msg) {
  const now = Date.now();
  if (lastFrameTime) {
    const latency = now - lastFrameTime;
    // Note: This is just inter-frame time, not true latency, 
    // but useful for UI feedback.
  }
  lastFrameTime = now;

  streamFrame.src = `data:image/jpeg;base64,${msg.data}`;
  currentMetadata = msg.metadata;
  
  // Update Resolution
  statRes.textContent = `${msg.metadata.deviceWidth} x ${msg.metadata.deviceHeight}`;

  // Update FPS
  frameCount++;
  const elapsed = now - lastFpsUpdate;
  if (elapsed >= 1000) {
    const fps = Math.round((frameCount * 1000) / elapsed);
    statFps.textContent = fps;
    frameCount = 0;
    lastFpsUpdate = now;
  }
}

function handleStatus(msg) {
  log(`Status Update: Connected=${msg.connected}, Screencasting=${msg.screencasting}`);
}

// Coordinate mapping
function getMappedCoords(e) {
  if (!currentMetadata) return null;

  const rect = interactionLayer.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // Scale to device dimensions
  const scaleX = currentMetadata.deviceWidth / rect.width;
  const scaleY = currentMetadata.deviceHeight / rect.height;

  return {
    x: Math.round(x * scaleX),
    y: Math.round(y * scaleY)
  };
}

// Interaction Listeners
interactionLayer.addEventListener('mousedown', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const coords = getMappedCoords(e);
  if (!coords) return;

  const button = e.button === 0 ? 'left' : (e.button === 2 ? 'right' : 'middle');
  
  socket.send(JSON.stringify({
    type: 'input_mouse',
    eventType: 'mousePressed',
    x: coords.x,
    y: coords.y,
    button: button,
    clickCount: 1
  }));
});

interactionLayer.addEventListener('mouseup', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const coords = getMappedCoords(e);
  if (!coords) return;

  const button = e.button === 0 ? 'left' : (e.button === 2 ? 'right' : 'middle');
  
  socket.send(JSON.stringify({
    type: 'input_mouse',
    eventType: 'mouseReleased',
    x: coords.x,
    y: coords.y,
    button: button
  }));
});

interactionLayer.addEventListener('mousemove', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const coords = getMappedCoords(e);
  if (!coords) return;

  socket.send(JSON.stringify({
    type: 'input_mouse',
    eventType: 'mouseMoved',
    x: coords.x,
    y: coords.y
  }));
});

interactionLayer.addEventListener('wheel', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  const coords = getMappedCoords(e);
  if (!coords) return;

  e.preventDefault();
  socket.send(JSON.stringify({
    type: 'input_mouse',
    eventType: 'mouseWheel',
    x: coords.x,
    y: coords.y,
    deltaX: e.deltaX,
    deltaY: e.deltaY
  }));
}, { passive: false });

// Keyboard Listeners
window.addEventListener('keydown', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  // Don't send if focused on input
  if (document.activeElement.tagName === 'INPUT') return;

  e.preventDefault();

  let modifiers = 0;
  if (e.altKey) modifiers |= 1;
  if (e.ctrlKey) modifiers |= 2;
  if (e.metaKey) modifiers |= 4;
  if (e.shiftKey) modifiers |= 8;

  socket.send(JSON.stringify({
    type: 'input_keyboard',
    eventType: 'keyDown',
    key: e.key,
    code: e.code,
    modifiers: modifiers
  }));

  // Also send char event if it's a character
  if (e.key.length === 1) {
    socket.send(JSON.stringify({
      type: 'input_keyboard',
      eventType: 'char',
      text: e.key
    }));
  }
});

window.addEventListener('keyup', (e) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  if (document.activeElement.tagName === 'INPUT') return;

  socket.send(JSON.stringify({
    type: 'input_keyboard',
    eventType: 'keyUp',
    key: e.key,
    code: e.code
  }));
});

// UI Event Listeners
connectBtn.addEventListener('click', () => {
  if (socket) {
    socket.close();
  } else {
    connect();
  }
});

document.getElementById('clear-log-btn').addEventListener('click', () => {
  logContainer.innerHTML = '';
});

// Context Menu prevention
interactionLayer.addEventListener('contextmenu', (e) => e.preventDefault());
