
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { 
  useAllOrdersQuery, 
  useGetNonPaymentOrdersQuery, 
  useGetAdminCompletedOrdersQuery 
} from "@/redux/api/orderAPI";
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
import { Order } from "@/types/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ORDERS_PER_PAGE = 7;

const Orders = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Using different queries based on the active tab
// Using different queries based on the active tab
const { data: allOrdersData, isLoading: allOrdersLoading } =
  useAllOrdersQuery(undefined, {
    skip: !user || activeTab !== "all",
  });

const { data: pendingOrdersData, isLoading: pendingOrdersLoading } =
  useGetNonPaymentOrdersQuery(undefined, {
    skip: !user || activeTab !== "pending",
  });

const { data: completedOrdersData, isLoading: completedOrdersLoading } =
  useGetAdminCompletedOrdersQuery(undefined, {
    skip: !user || activeTab !== "completed",
  });

  // Determine which data to use based on active tab
  const data = activeTab === "all" 
    ? allOrdersData 
    : activeTab === "pending" 
      ? pendingOrdersData 
      : completedOrdersData;
  
  const isLoading = activeTab === "all" 
    ? allOrdersLoading 
    : activeTab === "pending" 
      ? pendingOrdersLoading 
      : completedOrdersLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  if (!data || !data.orders) {
    return (
      <div className="text-red-500 p-4 bg-red-50 rounded-md">
        Error loading order data. Please try again later.
      </div>
    );
  }

  const totalPages = Math.ceil(data.orders.length / ORDERS_PER_PAGE);
  
  // Get current page orders
  const indexOfLastOrder = currentPage * ORDERS_PER_PAGE;
  const indexOfFirstOrder = indexOfLastOrder - ORDERS_PER_PAGE;
  const currentOrders = data.orders.slice(indexOfFirstOrder, indexOfLastOrder);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page when changing tabs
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
      <h1 className="text-3xl font-bold mb-6">Orders Management</h1>
      
      <Tabs 
        defaultValue="all"
        value={activeTab} 
        onValueChange={handleTabChange}
        className="mb-8"
      >
        <div className="flex justify-start">
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="all">Pending</TabsTrigger>
            <TabsTrigger value="pending">Payment Pending</TabsTrigger>
            <TabsTrigger value="completed">Delivered</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="all" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <OrdersTable 
                orders={currentOrders} 
                calculateTotalQuantity={calculateTotalQuantity}
              />
              {renderPagination(pageNumbers, currentPage, handlePageChange, totalPages)}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="pending" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Pending Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <OrdersTable 
                orders={currentOrders} 
                calculateTotalQuantity={calculateTotalQuantity}
              />
              {renderPagination(pageNumbers, currentPage, handlePageChange, totalPages)}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="completed" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Delivered Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <OrdersTable 
                orders={currentOrders} 
                calculateTotalQuantity={calculateTotalQuantity}
              />
              {renderPagination(pageNumbers, currentPage, handlePageChange, totalPages)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const OrdersTable = ({ 
  orders, 
  calculateTotalQuantity 
}: { 
  orders: Order[], 
  calculateTotalQuantity: (order: Order) => number 
}) => {
  return (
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
            <TableHead>Order Date</TableHead>
            <TableHead className="w-24">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            console.log("Rendering order:", order),  // Debugging line to check order data
            <TableRow key={order._id}>
              <TableCell className="font-medium">
                {order._id.substring(0, 8)}...
              </TableCell>
              <TableCell>{order.user.name}</TableCell>
              <TableCell>₹{order.total.toFixed(2)}</TableCell>
              <TableCell>₹{order.discount.toFixed(2)}</TableCell>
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
              <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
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
  );
};

const renderPagination = (
  pageNumbers: (number | string)[],
  currentPage: number,
  handlePageChange: (page: number) => void,
  totalPages: number
) => {
  if (totalPages <= 1) return null;

  return (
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
  );
};

export default Orders;
