// // import "dotenv/config";
// // import app from "./src/app.js";
// // import connectDatabase from "./src/config/database.js";

// // const PORT = process.env.PORT || 5000;

// // const startServer = async () => {
// //   try {
// //     await connectDatabase();

// //     const server = app.listen(PORT, () => {
// //       console.log(
// //         `SkillSwap API running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
// //       );
// //     });

// //     const shutdown = (signal) => {
// //       console.log(`${signal} received. Closing HTTP server.`);
// //       server.close(() => process.exit(0));
// //     };

// //     process.on("SIGTERM", () => shutdown("SIGTERM"));
// //     process.on("SIGINT", () => shutdown("SIGINT"));
// //   } catch (error) {
// //     console.error(`Server startup failed: ${error.message}`);
// //     process.exit(1);
// //   }
// // };

// // startServer();
// // import "dotenv/config";
// // import http from "http";
// // import { Server } from "socket.io";

// // import app from "./src/app.js";
// // import connectDatabase from "./src/config/database.js";

// // const PORT = process.env.PORT || 5000;

// // const onlineUsers = new Map();

// // const startServer = async () => {
// //   try {
// //     await connectDatabase();

// //     const httpServer = http.createServer(app);

// //     const io = new Server(httpServer, {
// //       cors: {
// //         origin: process.env.CLIENT_URL || "http://localhost:5173",
// //         credentials: true,
// //       },
// //     });
// // import "dotenv/config";
// // import app from "./src/app.js";
// // import connectDatabase from "./src/config/database.js";

// // const PORT = process.env.PORT || 5000;

// // const startServer = async () => {
// //   try {
// //     await connectDatabase();

// //     const server = app.listen(PORT, () => {
// //       console.log(
// //         `SkillSwap API running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
// //       );
// //     });

// //     const shutdown = (signal) => {
// //       console.log(`${signal} received. Closing HTTP server.`);
// //       server.close(() => process.exit(0));
// //     };

// //     process.on("SIGTERM", () => shutdown("SIGTERM"));
// //     process.on("SIGINT", () => shutdown("SIGINT"));
// //   } catch (error) {
// //     console.error(`Server startup failed: ${error.message}`);
// //     process.exit(1);
// //   }
// // };

// // startServer();
// import "dotenv/config";
// import app from "./src/app.js";
// import connectDatabase from "./src/config/database.js";

// const PORT = process.env.PORT || 5000;

// const startServer = async () => {
//   try {
//     await connectDatabase();

//     const server = app.listen(PORT, () => {
//       console.log(
//         `SkillSwap API running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
//       );
//     });

//     const shutdown = (signal) => {
//       console.log(`${signal} received. Closing HTTP server.`);
//       server.close(() => process.exit(0));
//     };

//     process.on("SIGTERM", () => shutdown("SIGTERM"));
//     process.on("SIGINT", () => shutdown("SIGINT"));
//   } catch (error) {
//     console.error(`Server startup failed: ${error.message}`);
//     process.exit(1);
//   }
// };

// startServer();
// import "dotenv/config";
// import http from "http";
// import { Server } from "socket.io";

// import app from "./src/app.js";
// import connectDatabase from "./src/config/database.js";

// const PORT = process.env.PORT || 5000;

// const onlineUsers = new Map();

// const startServer = async () => {
//   try {
//     await connectDatabase();

//     const httpServer = http.createServer(app);

//     const io = new Server(httpServer, {
//       cors: {
//         origin:
//           process.env.CLIENT_URL ||
//           "http://localhost:5173",
//         credentials: true,
//       },
//     });

//     io.on("connection", (socket) => {
//       console.log(
//         "User connected:",
//         socket.id,
//       );

//       // User joins
//       socket.on("join", (userId) => {
//         onlineUsers.set(
//           userId,
//           socket.id,
//         );

//         console.log(
//           `User ${userId} joined with socket ${socket.id}`,
//         );

//         console.log(
//           "Online Users:",
//           onlineUsers.size,
//         );
//       });

//       // Real-time message
//       socket.on(
//         "send-message",
//         ({ receiverId, message }) => {
//           const receiverSocketId =
//             onlineUsers.get(
//               receiverId,
//             );

//           if (receiverSocketId) {
//             io.to(
//               receiverSocketId,
//             ).emit(
//               "receive-message",
//               message,
//             );

//             console.log(
//               `Message delivered to ${receiverId}`,
//             );
//           } else {
//             console.log(
//               `User ${receiverId} is offline`,
//             );
//           }
//         },
//       );

//       // Disconnect
//       socket.on(
//         "disconnect",
//         () => {
//           for (const [
//             userId,
//             socketId,
//           ] of onlineUsers.entries()) {
//             if (
//               socketId === socket.id
//             ) {
//               onlineUsers.delete(
//                 userId,
//               );

//               console.log(
//                 `User ${userId} disconnected`,
//               );

//               break;
//             }
//           }

//           console.log(
//             "User disconnected:",
//             socket.id,
//           );
//         },
//       );
//     });

//     const server =
//       httpServer.listen(
//         PORT,
//         () => {
//           console.log(
//             `SkillSwap API running in ${
//               process.env
//                 .NODE_ENV ||
//               "development"
//             } mode on port ${PORT}`,
//           );
//         },
//       );

//     const shutdown = (
//       signal,
//     ) => {
//       console.log(
//         `${signal} received. Closing HTTP server.`,
//       );

//       server.close(() =>
//         process.exit(0),
//       );
//     };

//     process.on(
//       "SIGTERM",
//       () =>
//         shutdown("SIGTERM"),
//     );

//     process.on(
//       "SIGINT",
//       () =>
//         shutdown("SIGINT"),
//     );
//   } catch (error) {
//     console.error(
//       `Server startup failed: ${error.message}`,
//     );

//     process.exit(1);
//   }
// };

// startServer();

export let io;

import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./src/app.js";
import connectDatabase from "./src/config/database.js";
import User from "./src/models/User.js";

const PORT = process.env.PORT || 5000;

const onlineUsers = new Map();
global.onlineUsers = onlineUsers;

const startServer = async () => {
  try {
    await connectDatabase();

    const httpServer = http.createServer(app);

   io = new Server(httpServer, {
      cors: {
        origin:
          process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL ||
          // "https://ppcl6frs-5000.inc1.devtunnels.ms/",
          "http://localhost:5173",
        credentials: true,
      },
    });

    io.on("connection", (socket) => {
      console.log(
        "User connected:",
        socket.id,
      );

      // USER JOIN
      socket.on(
        "join",
        async (userId) => {
          try {
            onlineUsers.set(
              userId,
              socket.id,
            );

            await User.findByIdAndUpdate(
              userId,
              {
                isOnline: true,
                lastSeen: new Date(),
              },
            );

            console.log(
              `User ${userId} joined with socket ${socket.id}`,
            );

            console.log(
              "Online Users:",
              onlineUsers.size,
            );
          } catch (error) {
            console.error(
              error.message,
            );
          }
        },
      );

      // SEND MESSAGE
      socket.on(
        "send-message",
        ({
          receiverId,
          message,
        }) => {
          const receiverSocketId =
            onlineUsers.get(
              receiverId,
            );

          if (
            receiverSocketId
          ) {
            io.to(
              receiverSocketId,
            ).emit(
              "receive-message",
              message,
            );

            console.log(
              `Message delivered to ${receiverId}`,
            );
          } else {
            console.log(
              `User ${receiverId} is offline`,
            );
          }
        },
      );

      // DISCONNECT
      socket.on(
        "disconnect",
        async () => {
          try {
            for (const [
              userId,
              socketId,
            ] of onlineUsers.entries()) {
              if (
                socketId ===
                socket.id
              ) {
                onlineUsers.delete(
                  userId,
                );

                await User.findByIdAndUpdate(
                  userId,
                  {
                    isOnline: false,
                    lastSeen:
                      new Date(),
                  },
                );

                console.log(
                  `User ${userId} disconnected`,
                );

                break;
              }
            }

            console.log(
              "User disconnected:",
              socket.id,
            );
          } catch (error) {
            console.error(
              error.message,
            );
          }
        },
      );
    });

    const server =
      httpServer.listen(
        PORT,
        () => {
          console.log(
            `SkillSwap API running in ${
              process.env
                .NODE_ENV ||
              "development"
            } mode on port ${PORT}`,
          );
        },
      );

    const shutdown = (
      signal,
    ) => {
      console.log(
        `${signal} received. Closing HTTP server.`,
      );

      server.close(() =>
        process.exit(0),
      );
    };

    process.on(
      "SIGTERM",
      () =>
        shutdown("SIGTERM"),
    );

    process.on(
      "SIGINT",
      () =>
        shutdown("SIGINT"),
    );
  } catch (error) {
    console.error(
      `Server startup failed: ${error.message}`,
    );

    process.exit(1);
  }
};

startServer();