
import { useCallback, useEffect, useMemo, useState } from "react";

import { apiRequest } from "../services/api";

import TransactionForm from "../components/TransactionForm";
import TransactionList from "../components/TransactionList";

const Transactions = () => {

    const [transactions, setTransactions] = useState([]);

    const [editingTransaction, setEditingTransaction] = useState(null);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // Filter states
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");


    // Fetch Transactions
    const fetchTransactions = useCallback(async () => {

        try {

            setError("");

            const data = await apiRequest("/transactions");

            setTransactions(data.transactions);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }

    }, []);


    useEffect(() => {

        fetchTransactions();

    }, [fetchTransactions]);


    // Add or Update Transaction
    const handleSubmit = async (transactionData) => {

        try {

            setError("");

            if (editingTransaction) {

                await apiRequest(
                    `/transactions/${editingTransaction._id}`,
                    {
                        method: "PUT",
                        body: JSON.stringify(transactionData)
                    }
                );

                setEditingTransaction(null);

            } else {

                await apiRequest("/transactions", {
                    method: "POST",
                    body: JSON.stringify(transactionData)
                });

            }

            await fetchTransactions();

        } catch (error) {

    setError(error.message);

    throw error;

}

    };


    // Edit Transaction
    const handleEdit = (transaction) => {

        setEditingTransaction(transaction);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };


    // Cancel Editing
    const handleCancel = () => {

        setEditingTransaction(null);

    };


    // Delete Transaction
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setError("");

            await apiRequest(`/transactions/${id}`, {
                method: "DELETE"
            });

            if (editingTransaction?._id === id) {
                setEditingTransaction(null);
            }

            await fetchTransactions();

        } catch (error) {

            setError(error.message);

        }

    };


    // Filter and Sort Transactions
    const filteredTransactions = useMemo(() => {

        let result = [...transactions];

        // Search by description or category
        if (search.trim()) {

            const searchTerm = search.toLowerCase().trim();

            result = result.filter((transaction) =>
                transaction.description.toLowerCase().includes(searchTerm) ||
                transaction.category.toLowerCase().includes(searchTerm)
            );

        }

        // Filter by type
        if (typeFilter !== "All") {

            result = result.filter(
                (transaction) => transaction.type === typeFilter
            );

        }

        // Filter by category
        if (categoryFilter !== "All") {

            result = result.filter(
                (transaction) => transaction.category === categoryFilter
            );

        }
        
        
        // Filter by start date
if (startDate) {

    result = result.filter((transaction) => {

        const transactionDate = new Date(transaction.date)
            .toISOString()
            .slice(0, 10);

        return transactionDate >= startDate;

    });

}


// Filter by end date
if (endDate) {

    result = result.filter((transaction) => {

        const transactionDate = new Date(transaction.date)
            .toISOString()
            .slice(0, 10);

        return transactionDate <= endDate;

    });

}

        // Sort by date
        result.sort((a, b) => {

            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();

            return sortOrder === "newest"
                ? dateB - dateA
                : dateA - dateB;

        });

        return result;

    },[
    transactions,
    search,
    typeFilter,
    categoryFilter,
    sortOrder,
    startDate,
    endDate
]);


    // Reset Filters
    const clearFilters = () => {

        setSearch("");
        setTypeFilter("All");
        setCategoryFilter("All");
        setSortOrder("newest");
        setStartDate("");
        setEndDate("");

    };


    return (

        <div className="transactions-page">

            <h1>Manage Transactions</h1>

            <p>Add, edit and manage your income and expenses.</p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <TransactionForm
                onSubmit={handleSubmit}
                editingTransaction={editingTransaction}
                onCancel={handleCancel}
            />


            {loading ? (

                <p>Loading transactions...</p>

            ) : (

                <>

                    {/* Filters Section */}
                    <div className="filters-container">

                        <h2>Search and Filter</h2>

                        <div className="filters-grid">

                            <input
                                type="text"
                                placeholder="Search description or category..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                            >
                                <option value="All">All Types</option>
                                <option value="Income">Income</option>
                                <option value="Expense">Expense</option>
                            </select>

                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                            >
                                <option value="All">All Categories</option>
                                <option value="Food">Food</option>
                                <option value="Travel">Travel</option>
                                <option value="Shopping">Shopping</option>
                                <option value="Bills">Bills</option>
                                <option value="Education">Education</option>
                                <option value="Health">Health</option>
                                <option value="Salary">Salary</option>
                                <option value="Freelance">Freelance</option>
                                <option value="Entertainment">Entertainment</option>
                                <option value="Other">Other</option>
                            </select>
                            <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    aria-label="Start date"
                                />

                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => setEndDate(e.target.value)}
                                aria-label="End date"
                            />
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                            </select>

                        </div>

                        <button
                            className="clear-filters-button"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>

                    </div>


                    <p className="results-count">
                        Showing {filteredTransactions.length} of {transactions.length} transactions
                    </p>


                    <TransactionList
                        transactions={filteredTransactions}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />

                </>

            )}

        </div>

    );

};

export default Transactions;
