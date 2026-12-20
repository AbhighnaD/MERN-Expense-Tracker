import { useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/aiAssistant.css";

const AIAssistant = () => {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSend = async (e) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        const userQuestion = question.trim();

        setMessages((prev) => [
            ...prev,
            { role: "user", content: userQuestion }
        ]);

        setQuestion("");
        setError("");
        setLoading(true);

        try {
            const data = await apiRequest("/ai/chat", {
                method: "POST",
                body: JSON.stringify({
                    question: userQuestion
                })
            });

            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: data.answer }
            ]);

        } catch (err) {
            setError(err.message || "Unable to get AI response");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-page">
            <div className="ai-container">

                <div className="ai-header">
                    <h1>AI Financial Assistant</h1>
                    <p>
                        Ask questions and get personalized insights
                        about your expenses.
                    </p>
                </div>

                <div className="ai-chat-box">

                    <div className="ai-messages">
                        {messages.length === 0 && (
                            <div className="ai-welcome">
                                <h2>Hello! 👋</h2>
                                <p>
                                    I'm your AI financial assistant.
                                    Ask me about your spending habits,
                                    expenses and savings.
                                </p>
                                <p className="ai-suggestion">
                                    Try: "Analyze my expenses and
                                    identify my highest spending category."
                                </p>
                            </div>
                        )}

                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`ai-message ${message.role}`}
                            >
                                <strong>
                                    {message.role === "user" ? "You" : "AI Assistant"}
                                </strong>

                                <p>{message.content}</p>
                            </div>
                        ))}

                        {loading && (
                            <div className="ai-loading">
                                AI is analyzing your financial data...
                            </div>
                        )}
                    </div>

                    {error && (
                        <p className="ai-error">{error}</p>
                    )}

                    <form onSubmit={handleSend} className="ai-input-form">
                        <input
                            type="text"
                            placeholder="Ask about your expenses..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={loading}
                        />

                        <button type="submit" disabled={loading || !question.trim()}>
                            {loading ? "Thinking..." : "Send"}
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
};

export default AIAssistant;