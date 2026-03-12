import { useEffect, useState } from "react";
import { WS_BASE } from "../lib/api";
import { C } from "../theme";

export function ViewportPreview({ runId }: { runId?: string | null }) {
  const [frame, setFrame] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!runId) return;

    const ws = new WebSocket(`${WS_BASE}/ws/testruns/${runId}/viewport`);
    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "frame") {
          setFrame(msg.data);
        }
      } catch {
        // ignore malformed frames
      }
    };

    return () => ws.close();
  }, [runId]);

  if (!runId) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.textMid }}>Live Viewport</span>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: connected ? C.success : C.textMuted,
          }}
        />
        <span style={{ fontSize: 11, color: C.textMuted }}>
          {connected ? "Connected" : "Disconnected"}
        </span>
      </div>
      <div
        style={{
          background: C.navy,
          borderRadius: 10,
          overflow: "hidden",
          aspectRatio: "16/9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `1.5px solid ${C.border}`,
        }}
      >
        {frame ? (
          <img
            src={`data:image/jpeg;base64,${frame}`}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
            alt="viewport"
          />
        ) : (
          <span
            style={{
              color: "#475569",
              fontSize: 12,
              fontFamily: "monospace",
            }}
          >
            No frame received yet…
          </span>
        )}
      </div>
    </div>
  );
}

