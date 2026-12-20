import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";

import { apiRequest } from "../services/api";

import { useAuth } from "../context/AuthContext";


const COLORS = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#dc2626",
    "#9333ea",
    "#0891b2",
    "#db2777",
    "#65a30d",
    "#ea580c",
    "#64748b"
];


const Dashboard = () => {

    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const [dashboardData, setDashboardData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // Fetch Dashboard Data
    useEffect(() => {

        const fetchDashboard = async () => {

            try {

                const data = await apiRequest("/dashboard");

                setDashboardData(data);

            } catch (error) {

                setError(error.message);

            } finally {

                setLoading(false);

            }

        };

        fetchDashboard();

    }, []);


    // Logout
    const handleLogout = () => {

        logout();

        navigate("/login");

    };


    // Format Currency
    const formatCurrency = (amount) => {

        return `₹${Number(amount).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })}`;

    };


    // Format Date
    const formatDate = (date) => {

        return new Date(date).toLocaleDateString("en-IN");

    };


    if (loading) {

        return <h2 className="loading-message">Loading Dashboard...</h2>;

    }


    if (error) {

        return (
            <div className="dashboard-page">

                <h2>Unable to load dashboard</h2>

                <p className="error-message">{error}</p>

                <button onClick={() => window.location.reload()}>
                    Retry
                </button>

            </div>
        );

    }


    const {
        summary,
        recentTransactions,
        monthlyChart,
        categoryChart
    } = dashboardData;


    return (

        <div className="dashboard-page">

            {/* Header */}

            <header className="dashboard-header">

                <div>
                    <h1>Expense Tracker</h1>
                    <p>Welcome back, {user.name}!</p>
                </div>

                <nav>
                    <Link to="/transactions">
                        Transactions
                    </Link>

                    <button
                        type="button"
                        onClick={() => navigate("/ai-assistant")}
                        className="ai-assistant-button"
                    >
                        ✨ AI Financial Assistant
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </nav>

            </header>


            {/* Financial Summary */}

            <section className="summary-section">

                <div className="summary-card income-card">

                    <h3>Total Income</h3>

                    <h2>
                        {formatCurrency(summary.totalIncome)}
                    </h2>

                </div>


                <div className="summary-card expense-card">

                    <h3>Total Expenses</h3>

                    <h2>
                        {formatCurrency(summary.totalExpenses)}
                    </h2>

                </div>


                <div className="summary-card balance-card">

                    <h3>Remaining Balance</h3>

                    <h2>
                        {formatCurrency(summary.balance)}
                    </h2>

                </div>

            </section>


            {/* Charts */}

            <section className="charts-section">


                {/* Monthly Chart */}

                <div className="chart-container">

                    <h2>Monthly Income vs Expenses</h2>

                    {monthlyChart.length === 0 ? (

                        <p>No monthly data available.</p>

                    ) : (

                        <ResponsiveContainer width="100%" height={300}>

                            <BarChart data={monthlyChart}>

                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis dataKey="month" />

                                <YAxis />

                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                />

                                <Legend />

                                <Bar
                                    dataKey="income"
                                    name="Income"
                                    fill="#16a34a"
                                />

                                <Bar
                                    dataKey="expenses"
                                    name="Expenses"
                                    fill="#dc2626"
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    )}

                </div>


                {/* Category Chart */}

                <div className="chart-container">

                    <h2>Category-wise Expenses</h2>

                    {categoryChart.length === 0 ? (

                        <p>No expense data available.</p>

                    ) : (

                        <ResponsiveContainer width="100%" height={300}>

                            <PieChart>

                                <Pie
                                    data={categoryChart}
                                    dataKey="amount"
                                    nameKey="category"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label={({ category }) => category}
                                >

                                    {categoryChart.map((item, index) => (

                                        <Cell
                                            key={item.category}
                                            fill={COLORS[index % COLORS.length]}
                                        />

                                    ))}

                                </Pie>

                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                />

                                <Legend />

                            </PieChart>

                        </ResponsiveContainer>

                    )}

                </div>

            </section>


            {/* Recent Transactions */}

            <section className="recent-transactions">

                <div className="section-heading">

                    <h2>Recent Transactions</h2>

                    <Link to="/transactions">
                        View All
                    </Link>

                </div>


                {recentTransactions.length === 0 ? (

                    <p>No transactions available.</p>

                ) : (

                    <div className="dashboard-table-wrapper">

                        <table>

                            <thead>

                                <tr>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                </tr>

                            </thead>


                            <tbody>

                                {recentTransactions.map((transaction) => (

                                    <tr key={transaction._id}>

                                        <td>
                                            {formatDate(transaction.date)}
                                        </td>

                                        <td>
                                            {transaction.description}
                                        </td>

                                        <td>
                                            {transaction.category}
                                        </td>

                                        <td className={
                                            transaction.type === "Income"
                                                ? "income-text"
                                                : "expense-text"
                                        }>
                                            {transaction.type}
                                        </td>

                                        <td>
                                            {formatCurrency(transaction.amount)}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </div>

    );

};

export default Dashboard;