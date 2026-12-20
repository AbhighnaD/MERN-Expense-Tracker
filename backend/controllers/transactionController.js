
const Transaction = require("../models/Transaction");

const allowedCategories = [
    "Food",
    "Travel",
    "Shopping",
    "Bills",
    "Education",
    "Health",
    "Salary",
    "Freelance",
    "Entertainment",
    "Other"
];


// Add Transaction
const addTransaction = async (req, res) => {
    try {
        const {
            amount,
            category,
            description,
            date,
            type
        } = req.body;

        if (
            amount === undefined ||
            !category ||
            !description ||
            !date ||
            !type
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const numericAmount = Number(amount);

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0
        ) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        if (!["Income", "Expense"].includes(type)) {
            return res.status(400).json({
                message: "Invalid transaction type"
            });
        }

        if (!description.trim() || description.trim().length > 200) {
            return res.status(400).json({
                message: "Description must contain 1 to 200 characters"
            });
        }

        const transactionDate = new Date(date);

        if (Number.isNaN(transactionDate.getTime())) {
            return res.status(400).json({
                message: "Invalid transaction date"
            });
        }

        const transaction = await Transaction.create({
            user: req.userId,
            amount: numericAmount,
            category,
            description: description.trim(),
            date: transactionDate,
            type
        });

        res.status(201).json({
            message: "Transaction added successfully",
            transaction
        });

    } catch (error) {
        console.error("Add Transaction Error:", error);

        res.status(500).json({
            message: "Unable to add transaction"
        });
    }
};


// Get All Transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            user: req.userId
        }).sort({ date: -1, createdAt: -1 });

        res.status(200).json({
            count: transactions.length,
            transactions
        });

    } catch (error) {
        console.error("Get Transactions Error:", error);

        res.status(500).json({
            message: "Unable to fetch transactions"
        });
    }
};


// Update Transaction
const updateTransaction = async (req, res) => {
    try {
        const {
            amount,
            category,
            description,
            date,
            type
        } = req.body;

        if (
            amount === undefined ||
            !category ||
            !description ||
            !date ||
            !type
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const numericAmount = Number(amount);

        if (
            !Number.isFinite(numericAmount) ||
            numericAmount <= 0
        ) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        if (!["Income", "Expense"].includes(type)) {
            return res.status(400).json({
                message: "Invalid transaction type"
            });
        }

        if (!description.trim() || description.trim().length > 200) {
            return res.status(400).json({
                message: "Description must contain 1 to 200 characters"
            });
        }

        const transactionDate = new Date(date);

        if (Number.isNaN(transactionDate.getTime())) {
            return res.status(400).json({
                message: "Invalid transaction date"
            });
        }

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                amount: numericAmount,
                category,
                description: description.trim(),
                date: transactionDate,
                type
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            message: "Transaction updated successfully",
            transaction
        });

    } catch (error) {
        console.error("Update Transaction Error:", error);

        res.status(500).json({
            message: "Unable to update transaction"
        });
    }
};


// Delete Transaction
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            message: "Transaction deleted successfully"
        });

    } catch (error) {
        console.error("Delete Transaction Error:", error);

        res.status(500).json({
            message: "Unable to delete transaction"
        });
    }
};


module.exports = {
    addTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
};
