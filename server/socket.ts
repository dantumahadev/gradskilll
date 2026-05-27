import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";

export function initSocketServer(httpServer: HttpServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join a room corresponding to a specific event
    socket.on("join-event-room", (eventId: string) => {
      socket.join(eventId);
      console.log(`[Socket.IO] Client ${socket.id} joined event room: ${eventId}`);
    });

    // Send chat messages in real time
    socket.on("send-message", (data: { eventId: string; sender: string; text: string }) => {
      io.to(data.eventId).emit("new-message", data);
      
      // Simulate Organizer reply delay if sender was a sponsor
      if (data.sender === "sponsor") {
        setTimeout(() => {
          let responseText = "Thank you for reaching out! Let me check the desk roster schedule and get back to you.";
          const textLower = data.text.toLowerCase();
          
          if (textLower.includes("logo") || textLower.includes("banner")) {
            responseText = "Yes, Silver and Gold tier sponsor banners are projected in the main arena and checked during badge print.";
          } else if (textLower.includes("electricity") || textLower.includes("power") || textLower.includes("booth")) {
            responseText = "Double-power sockets (240V) are available for all Gold/Platinum sponsors at the physical booths.";
          } else if (textLower.includes("pass") || textLower.includes("ticket")) {
            responseText = "All sponsorship passes are auto-assigned to your profile and can be scanned at the desk onboarding.";
          }

          io.to(data.eventId).emit("new-message", {
            eventId: data.eventId,
            sender: "organizer",
            text: responseText,
          });
        }, 1500);
      }
    });

    // Broadcast new registration events instantly to the dashboard
    socket.on("live-registration", (data: { eventId: string; participantName: string }) => {
      io.emit("update-dashboard-metrics", {
        type: "REGISTRATION",
        eventId: data.eventId,
        message: `${data.participantName} has registered for the event!`,
      });
    });

    // Broadcast task movement across the Kanban board
    socket.on("task-moved", (data: { eventId: string; taskId: string; from: string; to: string }) => {
      socket.to(data.eventId).emit("task-updated", data);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}
