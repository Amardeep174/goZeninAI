
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function AIChatPage({ userData, onNavigate }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hi ${userData?.name || "there"}! 💪

I'm your goZenin AI Coach.

I can help you with:
- Personalized workout routines
- Muscle gain and fat loss
- Vegetarian nutrition and meal suggestions
- Exercise techniques and recovery

What would you like help with today?`
    }
  ]);

  const suggestions = [
    "Generate my personalized workout plan",
    "Suggest a vegetarian muscle-gain diet",
    "How can I improve my biceps?",
    "How much protein should I eat daily?"
  ];

  const sendMessage = async (text) => {
    const userMessage = text.trim();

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
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to get AI response.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Sorry, I couldn't respond. ${error.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-coach-page">
      <header className="ai-coach-topbar">
        <button onClick={() => onNavigate("dashboard")}>
          ← Dashboard
        </button>

        <div className="ai-coach-brand">
          <span>✦</span> goZenin AI Coach
        </div>

        <span className="ai-coach-status">● Online</span>
      </header>

      <main className="ai-coach-main">
        <div className="ai-coach-intro">
          <span className="ai-coach-tag">YOUR PERSONAL FITNESS ASSISTANT</span>
          <h1>Let's build a <span>stronger you.</span></h1>
          <p>
            Get personalized fitness and nutrition guidance
            based on your goals and profile.
          </p>
        </div>

        <div className="ai-coach-layout">
          <aside className="ai-coach-sidebar">
            <h3>Quick suggestions</h3>

            {suggestions.map((item, index) => (
              <button
                key={index}
                onClick={() => sendMessage(item)}
                disabled={loading}
              >
                {item} →
              </button>
            ))}

            <div className="ai-profile-card">
              <h3>Your fitness profile</h3>
              <p>Name: {userData?.name || "Athlete"}</p>
              <p>Goal: {userData?.onboarding?.goal || "Not set"}</p>
              <p>Level: {userData?.onboarding?.level || "Not set"}</p>
              <p>Diet: {userData?.onboarding?.diet || "Not set"}</p>
            </div>
          </aside>

          <section className="ai-coach-chat">
            <div className="ai-coach-chat-header">
              <div>
                <h2>AI Fitness Coach</h2>
                <p>Ask questions and get personalized guidance</p>
              </div>
              <span>✦</span>
            </div>

            <div className="ai-coach-conversation">
              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`ai-page-message ${
                    item.role === "user" ? "user-message" : "bot-message"
                  }`}
                >
                  {item.role === "assistant" && (
                    <div className="ai-message-label">✦ AI Coach</div>
                  )}

                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {item.content}
                  </ReactMarkdown>
                </div>
              ))}

              {loading && (
                <div className="ai-page-message bot-message">
                  AI Coach is preparing your recommendations...
                </div>
              )}
            </div>

            <form
              className="ai-coach-compose"
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(message);
              }}
            >
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask about workouts, nutrition or fitness..."
                disabled={loading}
              />

              <button type="submit" disabled={!message.trim() || loading}>
                Send ↑
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

export default AIChatPage;
