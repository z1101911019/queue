const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

/* หน้าเว็บ test */
app.get("/", (req, res) => {
  res.send("Cloud Queue Server Running");
});

/* Socket */
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  /* รับจาก Agent */
  socket.on("queue:update", (data) => {
    console.log("Queue:", data.length);

    /* ส่งต่อ Browser */
    io.emit("queue:broadcast", data);
  });
});

/* Render ใช้ PORT อัตโนมัติ */
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server running:", PORT);
});
