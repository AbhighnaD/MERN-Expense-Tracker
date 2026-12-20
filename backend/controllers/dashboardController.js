const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

const getDashboardData = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.userId);

        // 1. Calculate Total Income and Expenses
        const summary = await Transaction.aggregate([
            {
                $match: {
                    user: userId
                }
            },
            {
                $group: {
                    _id: "$type",
                    total: {
                        $sum: "$amount"
                    }
                }
            }
        ]);

        let totalIncome = 0;
        let totalExpenses = 0;

        summary.forEach((item) => {

            if (item._id === "Income") {
                totalIncome = item.total;
            }

            if (item._id === "Expense") {
                totalExpenses = item.total;
            }

        });

        const balance = totalIncome - totalExpenses;


        // 2. Get Recent Five Transactions
        const recentTransactions = await Transaction.find({
            user: userId
        })
            .sort({
                date: -1,
                createdAt: -1
            })
            .limit(5);


        // 3. Monthly Income and Expense Data
        const monthlyData = await Transaction.aggregate([
            {
                $match: {
                    user: userId
                }
            },
            {
                $group: {
                    _id: {
                        year: {
                            $year: "$date"
                        },
                        month: {
                            $month: "$date"
                        },
                        type: "$type"
                    },
                    total: {
                        $sum: "$amount"
                    }
                }
            },
            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }
        ]);


        // 4. Format Monthly Data
        const monthlyMap = {};

        monthlyData.forEach((item) => {

            const key = `${item._id.year}-${item._id.month}`;

            if (!monthlyMap[key]) {

                monthlyMap[key] = {
                    year: item._id.year,
                    month: item._id.month,
                    income: 0,
                    expenses: 0
                };

            }

            if (item._id.type === "Income") {
                monthlyMap[key].income = item.total;
            }

            if (item._id.type === "Expense") {
                monthlyMap[key].expenses = item.total;
            }

        });

        const monthlyChart = Object.values(monthlyMap).map((item) => {

            const monthName = new Date(
                item.year,
                item.month - 1
            ).toLocaleString("en-US", {
                month: "short"
            });

            return {
                month: `${monthName} ${item.year}`,
                income: item.income,
                expenses: item.expenses
            };

        });


        // 5. Category-wise Expense Breakdown
        const categoryData = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    type: "Expense"
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: {
                        $sum: "$amount"
                    }
                }
            },
            {
                $sort: {
                    total: -1
                }
            }
        ]);

        const categoryChart = categoryData.map((item) => ({
            category: item._id,
            amount: item.total
        }));


        // 6. Send Dashboard Response
        res.status(200).json({
            summary: {
                totalIncome,
                totalExpenses,
                balance
            },

            recentTransactions,

            monthlyChart,

            categoryChart
        });

    } catch (error) {

        console.error("Dashboard Error:", error);

        res.status(500).json({
            message: "Unable to fetch dashboard data"
        });

    }
};

module.exports = {
    getDashboardData
};
