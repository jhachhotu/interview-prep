import { Server } from "socket.io"

let io

export default function SocketHandler(req, res) {
  if (!res.socket.server.io) {
    io = new Server(res.socket.server, {
      path: "/api/socket",
      addTrailingSlash: false,
    })
    res.socket.server.io = io

    io.on("connection", (socket) => {
      console.log("Client connected:", socket.id)

      socket.on("join-room", (roomId, userId) => {
        socket.join(roomId)
        socket.to(roomId).emit("user-joined", userId)
      })

      socket.on("offer", (roomId, offer) => {
        socket.to(roomId).emit("offer", offer)
      })

      socket.on("answer", (roomId, answer) => {
        socket.to(roomId).emit("answer", answer)
      })

      socket.on("ice-candidate", (roomId, candidate) => {
        socket.to(roomId).emit("ice-candidate", candidate)
      })

      socket.on("code-change", (roomId, code, language) => {
        socket.to(roomId).emit("code-change", code, language)
      })

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id)
      })
    })
  }
  res.end()
}

export const config = {
  api: {
    bodyParser: false,
  },
}
