
import React from "react";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  _id: string;
  amount: number;
  discount: number;
  quantity: number;
  status: string;
  paymentStatus: boolean;
}

interface RecentOrdersTableProps {
  transactions: Transaction[];
}

const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({ transactions }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-left">
            <th className="px-4 py-3 font-medium text-gray-500">Order ID</th>
            <th className="px-4 py-3 font-medium text-gray-500">Amount</th>
            <th className="px-4 py-3 font-medium text-gray-500">Quantity</th>
            <th className="px-4 py-3 font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 font-medium text-gray-500">Payment</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {transactions.length > 0 ? (
            transactions.map((transaction) => (
              <tr key={transaction._id}>
                <td className="px-4 py-3 font-medium">
                  #{transaction._id}
                </td>
                <td className="px-4 py-3">
                ₹{transaction.amount.toFixed(2)}
                  {transaction.discount > 0 && (
                    <span className="text-xs text-green-600 ml-1">
                      (-₹{transaction.discount.toFixed(2)})
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{transaction.quantity}</td>
                <td className="px-4 py-3">
                  <Badge
                    className={
                      transaction.status === "Processing"
                        ? "bg-yellow-100 text-yellow-700"
                        : transaction.status === "Shipped"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }
                  >
                    {transaction.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    className={
                      transaction.paymentStatus
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }
                  >
                    {transaction.paymentStatus ? "Completed" : "Pending"}
                  </Badge>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="px-4 py-3 text-center text-gray-500">
                No recent transactions found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default RecentOrdersTable;
