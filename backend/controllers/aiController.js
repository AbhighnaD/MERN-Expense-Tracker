const Transaction = require("../models/Transaction");

const chatWithAI = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a question"
            });
        }

        if (question.length > 500) {
            return res.status(400).json({
                success: false,
                message: "Question must be under 500 characters"
            });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                success: false,
                message: "AI API key is not configured"
            });
        }

        // Fetch only the logged-in user's transactions
        const transactions = await Transaction.find({
            user: req.userId
        }).select("amount category type date").lean();

        // Calculate financial summary
        let totalIncome = 0;
        let totalExpenses = 0;
        const categoryExpenses = {};

        transactions.forEach((transaction) => {
            if (transaction.type === "Income") {
                totalIncome += transaction.amount;
            } else if (transaction.type === "Expense") {
                totalExpenses += transaction.amount;

                categoryExpenses[transaction.category] =
                    (categoryExpenses[transaction.category] || 0) +
                    transaction.amount;
            }
        });

        const financialSummary = {
            currency: "INR",
            totalTransactions: transactions.length,
            totalIncome,
            totalExpenses,
            balance: totalIncome - totalExpenses,
            expensesByCategory: categoryExpenses
        };

        // Send financial summary to Groq AI
        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "system",
                            content: `You are an AI financial assistant for an Expense Tracker application.

Analyze the user's financial summary and answer their questions using the provided data.

All amounts are in Indian Rupees (INR).
Give simple, personalized and practical financial insights.
Do not invent financial figures.
If data is unavailable, clearly mention that.
You provide suggestions only and never make financial transactions.`
                        },
                        {
                            role: "user",
                            content: `Financial Summary:
${JSON.stringify(financialSummary)}

User Question:
${question}`
                        }
                    ],
                    max_completion_tokens: 500,
                    include_reasoning: false
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Groq API Error:", data);

            return res.status(502).json({
                success: false,
                message: "AI service request failed"
            });
        }

        res.status(200).json({
            success: true,
            financialSummary,
            answer: data.choices[0].message.content
        });

    } catch (error) {
        console.error("AI Controller Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to generate financial insights"
        });
    }
};

module.exports = { chatWithAI };