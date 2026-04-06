import React, { useState, useEffect, useRef } from 'react';

function App() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]); // NEW: chat messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const chatEndRef = useRef(null);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async () => {
    if (!query.trim()) return;

    setError('');
    setLoading(true);

    // Add user message
    const userMessage = { type: "user", text: query };
    setMessages((prev) => [...prev, userMessage]);

    try {
      let chatHistory = [];
      chatHistory.push({ role: "user", parts: [{ text: query }] });

      const payload = { contents: chatHistory };

      const apiKey = process.env.REACT_APP_GEMINI_KEY;;
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const apiResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json();
        throw new Error(`API error: ${apiResponse.status} ${errorData.error.message || apiResponse.statusText}`);
      }

      const result = await apiResponse.json();

      if (
        result.candidates &&
        result.candidates.length > 0 &&
        result.candidates[0].content?.parts?.length > 0
      ) {
        const text = result.candidates[0].content.parts[0].text;

        // Add bot message
        const botMessage = { type: "bot", text };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        setError('Unexpected API response structure.');
      }

    } catch (err) {
      console.error(err);
      setError(`Failed: ${err.message}`);
    } finally {
      setLoading(false);
      setQuery('');
    }
  };

  return (
    <div className="app-container">

      <div className="chat-header">Conor AI 🤖</div>

      {/* Chat Body */}
      <div className="chat-body">

        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            {msg.text}
          </div>
        ))}

        {loading && (
          <div className="message bot">Typing...</div>
        )}

        {error && (
          <div className="message bot" style={{ color: "red" }}>
            {error}
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Area */}
      <div className="chat-input-area">
        <input
          className="chat-input"
          placeholder="Type your message..."
          value={query}
          onChange={handleInputChange}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        <button
          onClick={handleSubmit}
          className="send-button"
          disabled={loading}
        >
          Send
        </button>
      </div>

    </div>
  );
}

export default App;