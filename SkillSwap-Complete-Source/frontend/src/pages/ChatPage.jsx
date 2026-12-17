import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

export default function ChatPage() {
  const { userId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [chatError, setChatError] = useState("");

  const loadMessages = useCallback(async () => {
    try {
      setChatError("");
      const { data } = await api.get(`/messages/${userId}`);
      setMessages(data.messages || []);
    } catch (error) {
      const msg = error.response?.data?.message || "Unable to load messages";
      setChatError(msg);
      console.error(error);
    }
  }, [userId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!user?._id) return;

    socket.emit("join", user._id);

    const handleReceiveMessage = (message) => {
      const senderId =
        typeof message.sender === "object" ? message.sender?._id : message.sender;
      if (senderId === userId || senderId === user._id) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socket.on("receive-message", handleReceiveMessage);

    return () => {
      socket.off("receive-message", handleReceiveMessage);
    };
  }, [user?._id, userId]);

  const sendMessage = async (event) => {
    if (event) event.preventDefault();
    if (!text.trim()) return;

    try {
      const { data } = await api.post("/messages", {
        receiverId: userId,
        text,
      });

      setMessages((prev) => [...prev, data.message]);

      socket.emit("send-message", {
        receiverId: userId,
        message: data.message,
      });

      setText("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send message");
      console.error(error);
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-black">Chat</h1>

      {chatError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {chatError}
        </div>
      )}

      <div className="mb-4 h-[500px] overflow-y-auto rounded-xl border bg-white p-4">
        {messages.map((message, index) => {
          const senderId =
            typeof message.sender === "object"
              ? message.sender?._id
              : message.sender;

          const isMe = senderId === user?._id;

          return (
            <div
              key={message._id || index}
              className={`mb-3 flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[70%] rounded-xl px-4 py-2 text-white ${
                  isMe ? "bg-coral" : "bg-gray-500"
                }`}
              >
                {message.text}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={sendMessage} className="flex gap-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-xl border p-3"
        />

        <button
          type="submit"
          className="rounded-xl bg-coral px-5 py-3 text-white"
        >
          Send
        </button>
      </form>
    </div>
  );
}