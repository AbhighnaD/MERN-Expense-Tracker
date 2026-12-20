
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        category: {
            type: String,
            required: true,
            enum: [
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
            ]
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        date: {
            type: Date,
            required: true
        },

        type: {
            type: String,
            required: true,
            enum: ["Income", "Expense"]
        }
    },
    {
        timestamps: true
    }
);

transactionSchema.index({ user: 1, date: -1 });

const Transaction = mongoose.model(
    "Transaction",
    transactionSchema
);

module.exports = Transaction;
