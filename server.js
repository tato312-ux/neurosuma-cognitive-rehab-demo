import { WebSocketServer, WebSocket } from "ws";

const PORT = Number(process.env.NEUROSUMA_WS_PORT || 8787);
const sessions = new Map();

function safeSend(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (socket) => {
  let roomId = "default";

  socket.on("message", (raw) => {
    try {
      const message = JSON.parse(raw.toString());

      if (message.type === "join") {
        roomId = message.roomId || "default";
        const current = sessions.get(roomId);
        safeSend(socket, {
          type: "joined",
          roomId,
          session: current || null,
        });
        return;
      }

      if (message.type === "session-update") {
        roomId = message.roomId || roomId;
        sessions.set(roomId, message.session);

        for (const client of wss.clients) {
          safeSend(client, {
            type: "session-update",
            roomId,
            session: message.session,
          });
        }
      }
    } catch (error) {
      safeSend(socket, {
        type: "error",
        message: "Invalid message payload",
      });
    }
  });

  safeSend(socket, {
    type: "hello",
    roomId,
    message: "NeuroSuma sync server connected",
  });
});

console.log(`NeuroSuma WebSocket sync running on ws://0.0.0.0:${PORT}`);
