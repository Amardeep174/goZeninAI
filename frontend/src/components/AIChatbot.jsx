
import { useState } from "react";

function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your goZenin AI Coach. 💪 Ask me about workouts, nutrition, muscle gain or your fitness journey!"
    }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (event) => {
    event.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: userMessage }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://127.0.0.1:8000/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessage,
          history: updatedMessages
            .filter((item) => item.role !== "assistant" ||
              item.content !== messages[0].content)
            .map((item) => ({
              role: item.role === "assistant" ? "assistant" : "user",
              content: item.content
            }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to get an AI response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply
        }
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Sorry, something went wrong: ${error.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          className="ai-chat-toggle"
          onClick={() => setIsOpen(true)}
        >
          ✦ <span>AI Coach</span>
        </button>
      )}

      {isOpen && (
        <div className="ai-chat-window">
          <div className="ai-chat-header">
            <div className="ai-chat-avatar">✦</div>

            <div className="ai-chat-heading">
              <strong>goZenin AI Coach</strong>
              <span>● Online</span>
            </div>

            <button
              className="ai-chat-close"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-chat-bubble ${
                  item.role === "user"
                    ? "ai-user-message"
                    : "ai-bot-message"
                }`}
              >
                {item.content}
              </div>
            ))}

            {loading && (
              <div className="ai-chat-bubble ai-bot-message">
                AI Coach is thinking...
              </div>
            )}
          </div>

          <form
            className="ai-chat-input-area"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Ask your AI Coach..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={loading}
            />

            <button type="submit" disabled={!message.trim() || loading}>
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default AIChatbot;
