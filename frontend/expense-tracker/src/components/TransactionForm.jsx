
import { useEffect, useState } from "react";

const categories = [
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

const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const TransactionForm = ({
    onSubmit,
    editingTransaction,
    onCancel
}) => {

    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("Food");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState(getToday());
    const [type, setType] = useState("Expense");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // Populate form when editing
    useEffect(() => {

        if (editingTransaction) {

            setAmount(editingTransaction.amount);
            setCategory(editingTransaction.category);
            setDescription(editingTransaction.description);

            const transactionDate = new Date(
                editingTransaction.date
            );

            const year = transactionDate.getFullYear();
            const month = String(
                transactionDate.getMonth() + 1
            ).padStart(2, "0");

            const day = String(
                transactionDate.getDate()
            ).padStart(2, "0");

            setDate(`${year}-${month}-${day}`);

            setType(editingTransaction.type);

        } else {

            resetForm();

        }

    }, [editingTransaction]);


    const resetForm = () => {

        setAmount("");
        setCategory("Food");
        setDescription("");
        setDate(getToday());
        setType("Expense");
        setError("");

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        if (Number(amount) <= 0) {
            setError("Amount must be greater than zero");
            return;
        }

        if (!description.trim()) {
            setError("Please enter a description");
            return;
        }

        setLoading(true);

        try {

            await onSubmit({
                amount: Number(amount),
                category,
                description: description.trim(),
                date,
                type
            });

            resetForm();

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };


    return (
        <div className="transaction-form-container">

            <h2>
                {editingTransaction
                    ? "Edit Transaction"
                    : "Add Transaction"}
            </h2>

            <form onSubmit={handleSubmit}>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <label>Transaction Type</label>

                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                >
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                </select>


                <label>Amount (₹)</label>

                <input
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="0.01"
                    step="0.01"
                    required
                />


                <label>Category</label>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >

                    {categories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}

                </select>


                <label>Description</label>

                <input
                    type="text"
                    placeholder="Enter description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={200}
                    required
                />


                <label>Date</label>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />


                <button type="submit" disabled={loading}>
                    {loading
                        ? "Saving..."
                        : editingTransaction
                            ? "Update Transaction"
                            : "Add Transaction"}
                </button>


                {editingTransaction && (
                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                    >
                        Cancel Editing
                    </button>
                )}

            </form>

        </div>
    );
};

export default TransactionForm;
