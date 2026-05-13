import { useEffect, useRef, useState, useCallback } from "react";
import { WS_BASE } from "../lib/api";

interface ViewportMeta {
  deviceWidth: number;
  deviceHeight: number;
  pageScaleFactor?: number;
  scrollOffsetX?: number;
  scrollOffsetY?: number;
}

interface StreamStatus {
  connected: boolean;
  screencasting: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
}

export function ViewportPreview({ runId }: { runId?: string | null }) {
  const [frame, setFrame] = useState<string | null>(null);
  const [meta, setMeta] = useState<ViewportMeta | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus | null>(null);
  const [fps, setFps] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inputMode, setInputMode] = useState(true); // allow sending input events

  const wsRef = useRef<WebSocket | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const frameCountRef = useRef(0);
  const lastFpsTime = useRef(Date.now());

  // FPS counter
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - lastFpsTime.current) / 1000;
      setFps(Math.round(frameCountRef.current / elapsed));
      frameCountRef.current = 0;
      lastFpsTime.current = now;
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket connection
  useEffect(() => {
    if (!runId) return;

    let cancelled = false;
    const ws = new WebSocket(`${WS_BASE}/ws/testruns/${runId}/viewport`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (cancelled) { ws.close(); return; }
      setWsConnected(true);
    };
    ws.onclose = () => {
      if (cancelled) return;
      setWsConnected(false);
      setStreamStatus(null);
    };

    ws.onmessage = (e) => {
      if (cancelled) return;
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "frame") {
          setFrame(msg.data);
          setMeta(msg.metadata ?? null);
          frameCountRef.current++;
        } else if (msg.type === "status") {
          setStreamStatus({
            connected: msg.connected,
            screencasting: msg.screencasting,
            viewportWidth: msg.viewportWidth,
            viewportHeight: msg.viewportHeight,
          });
        } else if (msg.type === "error") {
          console.warn("[viewport] WS error:", msg.message);
        }
      } catch {
        // ignore malformed frames
      }
    };

    return () => {
      cancelled = true;
      wsRef.current = null;
      // If socket is still CONNECTING, wait for open then close to avoid
      // "WebSocket closed before connection established" browser error
      if (ws.readyState === WebSocket.CONNECTING) {
        ws.onopen = () => ws.close();
      } else {
        ws.close();
      }
    };
  }, [runId]);

  // --- Input injection helpers ---

  const sendInput = useCallback((payload: object) => {
    if (!inputMode) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, [inputMode]);

  /** Map a mouse event on the <img> to browser coordinates */
  const toBrowserCoords = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      const img = imgRef.current;
      if (!img || !meta) return null;
      const rect = img.getBoundingClientRect();
      const scaleX = meta.deviceWidth / rect.width;
      const scaleY = meta.deviceHeight / rect.height;
      return {
        x: Math.round((e.clientX - rect.left) * scaleX),
        y: Math.round((e.clientY - rect.top) * scaleY),
      };
    },
    [meta]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      const coords = toBrowserCoords(e);
      if (!coords) return;
      sendInput({ type: "input_mouse", eventType: "mouseMoved", ...coords });
    },
    [toBrowserCoords, sendInput]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      const coords = toBrowserCoords(e);
      if (!coords) return;
      const btn = e.button === 2 ? "right" : e.button === 1 ? "middle" : "left";
      sendInput({ type: "input_mouse", eventType: "mousePressed", ...coords, button: btn, clickCount: 1 });
    },
    [toBrowserCoords, sendInput]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      const coords = toBrowserCoords(e);
      if (!coords) return;
      const btn = e.button === 2 ? "right" : e.button === 1 ? "middle" : "left";
      sendInput({ type: "input_mouse", eventType: "mouseReleased", ...coords, button: btn });
    },
    [toBrowserCoords, sendInput]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLImageElement>) => {
      const coords = toBrowserCoords(e as unknown as React.MouseEvent<HTMLImageElement>);
      if (!coords) return;
      sendInput({ type: "input_mouse", eventType: "mouseWheel", ...coords, deltaX: e.deltaX, deltaY: e.deltaY });
    },
    [toBrowserCoords, sendInput]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      let modifiers = 0;
      if (e.altKey) modifiers |= 1;
      if (e.ctrlKey) modifiers |= 2;
      if (e.metaKey) modifiers |= 4;
      if (e.shiftKey) modifiers |= 8;
      sendInput({ type: "input_keyboard", eventType: "keyDown", key: e.key, code: e.code, modifiers });
      // Also send char for printable characters
      if (e.key.length === 1) {
        sendInput({ type: "input_keyboard", eventType: "char", text: e.key });
      }
    },
    [sendInput]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      let modifiers = 0;
      if (e.altKey) modifiers |= 1;
      if (e.ctrlKey) modifiers |= 2;
      if (e.metaKey) modifiers |= 4;
      if (e.shiftKey) modifiers |= 8;
      sendInput({ type: "input_keyboard", eventType: "keyUp", key: e.key, code: e.code, modifiers });
    },
    [sendInput]
  );

  // Fullscreen
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  if (!runId) return null;

  // Determine display state
  const isLive = wsConnected && streamStatus?.screencasting;
  const browserConnected = streamStatus?.connected ?? false;

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      tabIndex={0}
      style={{
        outline: "none",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#0a0a0c",
        borderRadius: isFullscreen ? 0 : 12,
        overflow: "hidden",
        border: isFullscreen ? "none" : "1px solid rgba(255, 255, 255, 0.1)",
        position: "relative",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      }}
    >
      {/* ── Header bar ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(22, 22, 26, 0.8)",
          backdropFilter: "blur(8px)",
          flexShrink: 0,
          gap: 12,
          zIndex: 20,
        }}
      >
        {/* Left: title + indicators */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="flex items-center gap-2">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: isLive ? "#10b981" : "#ef4444",
                boxShadow: isLive ? "0 0 10px #10b981" : "none",
                animation: isLive ? "pulse-dot 1.5s ease-in-out infinite" : "none",
              }}
            />
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#f8fafc",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Stream
            </span>
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 4,
                background: wsConnected ? "rgba(59, 130, 246, 0.1)" : "rgba(239, 64, 64, 0.1)",
                color: wsConnected ? "#60a5fa" : "#f87171",
                border: `1px solid ${wsConnected ? "rgba(59, 130, 246, 0.2)" : "rgba(239, 64, 64, 0.2)"}`,
              }}
            >
              {wsConnected ? "WS: OK" : "WS: OFF"}
            </span>
            {wsConnected && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: 4,
                  background: browserConnected ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                  color: browserConnected ? "#34d399" : "#f87171",
                  border: `1px solid ${browserConnected ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)"}`,
                }}
              >
                Browser: {browserConnected ? "Active" : "Idle"}
              </span>
            )}
          </div>
        </div>

        {/* Right: stats + controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {meta && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#94a3b8", fontSize: 11, fontFamily: "monospace" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>aspect_ratio</span>
              {meta.deviceWidth}×{meta.deviceHeight}
            </div>
          )}
          
          {isLive && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#34d399", fontSize: 11, fontWeight: 600, background: "rgba(16, 185, 129, 0.1)", padding: "2px 6px", borderRadius: 4 }}>
              {fps} FPS
            </div>
          )}

          <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.1)" }} />

          <button
            onClick={() => setInputMode((v) => !v)}
            style={{
              background: inputMode ? "rgba(59, 130, 246, 0.2)" : "transparent",
              border: `1px solid ${inputMode ? "rgba(59, 130, 246, 0.4)" : "rgba(255, 255, 255, 0.1)"}`,
              color: inputMode ? "#60a5fa" : "#94a3b8",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{inputMode ? "edit" : "edit_off"}</span>
            INPUT
          </button>

          <button
            onClick={toggleFullscreen}
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              color: "#f8fafc",
              borderRadius: 6,
              padding: "4px",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              {isFullscreen ? "fullscreen_exit" : "fullscreen"}
            </span>
          </button>
        </div>
      </div>


      {/* ── Viewport area ── */}
      <div
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050d1a",
          cursor: inputMode ? "crosshair" : "default",
        }}
      >
        {frame ? (
          <img
            ref={imgRef}
            src={`data:image/jpeg;base64,${frame}`}
            alt="browser viewport"
            onMouseMove={handleMouseMove}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onWheel={handleWheel}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              display: "block",
              userSelect: "none",
              cursor: inputMode ? "crosshair" : "default",
            }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              opacity: 0.35,
            }}
          >
            {/* Animated grid */}
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" style={{ opacity: 0.6 }}>
              <rect x="2" y="2" width="24" height="24" rx="3" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 2" />
              <rect x="30" y="2" width="24" height="24" rx="3" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 2" />
              <rect x="2" y="30" width="24" height="24" rx="3" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 2" />
              <rect x="30" y="30" width="24" height="24" rx="3" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 2" />
              <circle cx="28" cy="28" r="4" fill="#3b82f6" />
            </svg>
            <p style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", textAlign: "center", lineHeight: 1.6 }}>
              {!wsConnected
                ? "Connecting to stream…"
                : !browserConnected
                ? "Waiting for browser to connect…"
                : "Waiting for first frame…"}
            </p>
          </div>
        )}

        {/* Screencasting overlay badge */}
        {wsConnected && streamStatus && !streamStatus.screencasting && frame && (
          <div
            style={{
              position: "absolute",
              top: 8,
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(239,68,68,0.85)",
              color: "#fff",
              fontSize: 9,
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: 20,
              backdropFilter: "blur(4px)",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Screencast Paused
          </div>
        )}
      </div>

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
