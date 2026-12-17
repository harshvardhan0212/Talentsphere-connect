import { io } from "socket.io-client";

const socket = io(
  import.meta.env.VITE_SOCKET_URL ||
    (import.meta.env.PROD ? window.location.origin : "http://localhost:5000")
);

export default socket;