import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

export default function ChatPage() {
  const { userId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  // Load old messages
  useEffect(() => {
    loadMessages();
  }, [userId]);

  // Socket connection
  useEffect(() => {
    if (!user?._id) return;

    console.log("CHAT PAGE LOADED");
    console.log("Current Socket:", socket.id);

    socket.emit("join", user._id);

    socket.on("receive-message", (message) => {
      console.log(
        "RECEIVED MESSAGE:",
        message
      );

      setMessages((prev) => [
        ...prev,
        message,
      ]);
    });

    return () => {
      socket.off("receive-message");
    };
  }, [user]);

  const loadMessages = async () => {
    try {
      const { data } = await api.get(
        `/messages/${userId}`
      );

      setMessages(data.messages);
    } catch (error) {
      console.error(error);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      const { data } = await api.post(
        "/messages",
        {
          receiverId: userId,
          text,
        }
      );

      // Add instantly on sender screen
      setMessages((prev) => [
        ...prev,
        data.message,
      ]);

      // Send through socket
      socket.emit("send-message", {
        receiverId: userId,
        message: data.message,
      });

      setText("");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">
        Chat
      </h1>

      <div className="mb-4 h-[500px] overflow-y-auto rounded-xl border bg-white p-4">
        {messages.map((message) => {
          const senderId =
            typeof message.sender ===
            "object"
              ? message.sender?._id
              : message.sender;

          const isMe =
            senderId === user?._id;

          return (
            <div
              key={
                message._id ||
                Math.random()
              }
              className={`mb-3 flex ${
                isMe
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[70%] rounded-xl px-4 py-2 text-white ${
                  isMe
                    ? "bg-coral"
                    : "bg-gray-500"
                }`}
              >
                {message.text}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <input
          value={text}
          onChange={(e) =>
            setText(e.target.value)
          }
          placeholder="Type a message..."
          className="flex-1 rounded-xl border p-3"
        />

        <button
          onClick={sendMessage}
          className="rounded-xl bg-coral px-5 py-3 text-white"
        >
          Send
        </button>
      </div>
    </div>
  );
}