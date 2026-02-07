const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

/* =========================
   Store Queue (Memory)
========================= */
let QUEUE_STORE = {};

/* =========================
   Web Test
========================= */
app.get("/", (req, res) => {
  res.send("Cloud Queue Running");
});

/* =========================
   Socket
========================= */
io.on("connection", (socket) => {

  console.log("🌐 Connected:", socket.id);

  /* รับจาก Agent */
  socket.on("queue:update", (payload) => {

    /*
      payload = {
        hospital: 'HOS001',
        data: [ ... ]
      }
    */

    const hospital = payload.hospital || "DEFAULT";
    const data = payload.data || [];

    console.log(`📥 ${hospital}: ${data.length}`);

    /* เก็บล่าสุด */
    QUEUE_STORE[hospital] = data;

    /* Broadcast ให้ Browser */
    io.emit("queue:broadcast", {
      hospital: hospital,
      total: data.length,
      queues: data
    });

  });

  socket.on("disconnect", () => {
    console.log("❌ Disconnected:", socket.id);
  });

});

/* =========================
   API ให้ Web เรียกดู
========================= */
app.get("/api/queue/:hospital", (req, res) => {

  const hospital = req.params.hospital;

  res.json({
    hospital: hospital,
    total: (QUEUE_STORE[hospital] || []).length,
    data: QUEUE_STORE[hospital] || []
  });

});

/* =========================
   Start
========================= */
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("☁️ Server running:", PORT);
});
