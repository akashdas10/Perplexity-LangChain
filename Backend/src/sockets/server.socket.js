import { Server } from "socket.io"

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173"

let io
export function initSocket (httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: frontendUrl,
            credentials: true
        }
    })

    io.on("connection", (socket) => {
        console.log("A user connected: " + socket.id)
    })
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized")
    }
    return io
}