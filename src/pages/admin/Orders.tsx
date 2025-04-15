
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useAllOrdersQuery } from "@/redux/api/orderAPI";
import { RootState } from "@/redux/store";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Loader, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Order } from "@/types/types";

const ORDERS_PER_PAGE = 10;

const Orders = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading, error } = useAllOrdersQuery(user?._id || "");
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentFilter, setPaymentFilter] = useState<"all" | "Pending" | "Completed">("all");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  if (!data || error) {
    return (
      <div className="text-red-500 p-4 bg-red-50 rounded-md">
        Error loading order data. Please try again later.
      </div>
    );
  }

  // Filter orders based on payment status
  let filteredOrders = data.orders;
  if (paymentFilter !== "all") {
    filteredOrders = data.orders.filter(order => order.paymentStatus === paymentFilter);
  }

  const totalPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  
  // Get current page orders
  const indexOfLastOrder = currentPage * ORDERS_PER_PAGE;
  const indexOfFirstOrder = indexOfLastOrder - ORDERS_PER_PAGE;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Calculate total quantity for an order
  const calculateTotalQuantity = (order: Order): number => {
    return order.orderItems.reduce((total, item) => total + item.quantity, 0);
  };

  // Generate page numbers
  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pageNumbers.push(i);
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      pageNumbers.push("ellipsis");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Orders Management</h1>
      <p className="text-gray-500">Manage customer orders</p>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Orders</CardTitle>
          
          <div className="flex items-center gap-2">
            <span className="text-sm">Filter by payment:</span>
            <select
              className="border rounded-md px-2 py-1"
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value as "all" | "Pending" | "Completed");
                setCurrentPage(1); // Reset to first page when filter changes
              }}
            >
              <option value="all">All</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentOrders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-medium">
                      {order._id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>{order.user.name}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>${order.discount.toFixed(2)}</TableCell>
                    <TableCell>{calculateTotalQuantity(order)}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          order.status === "Processing" 
                            ? "bg-yellow-100 text-yellow-800" 
                            : order.status === "Shipped" 
                              ? "bg-blue-100 text-blue-800" 
                              : "bg-green-100 text-green-800"
                        }
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          order.paymentStatus === "Pending" 
                            ? "bg-red-100 text-red-800" 
                            : "bg-green-100 text-green-800"
                        }
                      >
                        {order.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link to={`/admin/orders/${order._id}`}>
                        <Button variant="outline" size="sm">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>

                {pageNumbers.map((pageNumber, index) => (
                  <React.Fragment key={index}>
                    {pageNumber === "ellipsis" ? (
                      <PaginationItem>
                        <span className="px-4 py-2">...</span>
                      </PaginationItem>
                    ) : (
                      <PaginationItem>
                        <PaginationLink
                          onClick={() => handlePageChange(pageNumber as number)}
                          isActive={currentPage === pageNumber}
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    )}
                  </React.Fragment>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Orders;
