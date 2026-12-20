
const TransactionList = ({
    transactions,
    onEdit,
    onDelete
}) => {

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN");
    };


    if (transactions.length === 0) {

        return (
            <div className="transaction-list-container">

                <h2>Transaction History</h2>

                <p>No transactions available.</p>

            </div>
        );

    }


    return (

        <div className="transaction-list-container">

            <h2>Transaction History</h2>

            <div className="transaction-table-wrapper">

                <table>

                    <thead>

                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Category</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Actions</th>
                        </tr>

                    </thead>


                    <tbody>

                        {transactions.map((transaction) => (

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

                                <td>
                                    <span
                                        className={
                                            transaction.type === "Income"
                                                ? "income-text"
                                                : "expense-text"
                                        }
                                    >
                                        {transaction.type}
                                    </span>
                                </td>

                                <td>
                                    ₹{transaction.amount.toLocaleString("en-IN")}
                                </td>

                                <td>

                                    <button
                                        className="edit-button"
                                        onClick={() => onEdit(transaction)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => onDelete(transaction._id)}
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>

    );
};

export default TransactionList;
