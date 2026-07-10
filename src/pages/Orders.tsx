
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { 
  useMyOrdersQuery, 
  useGetMyPendingOrdersQuery, 
  useGetMyCompletedOrdersQuery 
} from "@/redux/api/orderAPI";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Loader,
  Package,
  ShoppingBag,
  Truck,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const statusIcons = {
  "Processing": <Clock className="text-amber-500" />,
  "Shipped": <Truck className="text-blue-500" />,
  "Delivered": <CheckCircle className="text-green-500" />,
};

const ORDERS_PER_PAGE = 7;

const OrderCard = ({ order }: { order: any }) => (
  <Card key={order._id} className="overflow-hidden">
    <CardHeader className="bg-gray-50">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <CardTitle className="text-lg">
            Order #{order._id.substring(order._id.length - 8)}
          </CardTitle>
          <CardDescription>
            Placed by {order.user.name}
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full text-sm">
            {statusIcons[order.status as keyof typeof statusIcons] || <Package />}
            <span className="font-medium">{order.status}</span>
          </div>
          
          {order.paymentStatus && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              order.paymentStatus === "Completed" 
                ? "bg-green-100 text-green-700" 
                : "bg-amber-100 text-amber-700"
            }`}>
              {order.paymentStatus === "Completed" ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span className="font-medium">
                Payment: {order.paymentStatus === "Completed" ? "Verified" : "Pending Verification"}
              </span>
            </div>
          )}
        </div>
      </div>
    </CardHeader>
    <CardContent className="pt-6">
      <div className="grid gap-6">
        {/* Order Items - Simplified for list view */}
        <div>
          <h3 className="font-medium mb-3">Items</h3>
          <div className="space-y-4">
            {order.orderItems.slice(0, 2).map((item: any, index: number) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                  <img
                    src={item.photo || "/placeholder.jpg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-grow">
                  <h4 className="font-medium">{item.name}</h4>
                  <p className="text-sm text-navy/60">
                  ₹{item.price} × {item.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                  ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
            {order.orderItems.length > 2 && (
              <p className="text-sm text-navy/60">
                And {order.orderItems.length - 2} more item(s)
              </p>
            )}
          </div>
        </div>
      </div>
    </CardContent>
    <CardFooter className="bg-gray-50 flex justify-end">
      <Link to={`/orders/${order._id}`}>
  <Button>View Details</Button>
</Link>
    </CardFooter>
  </Card>
);

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
const { data: allOrdersData, isLoading: allOrdersLoading } =
  useMyOrdersQuery(undefined, {
    skip: !user || activeTab !== "all",
  });

const { data: pendingOrdersData, isLoading: pendingOrdersLoading } =
  useGetMyPendingOrdersQuery(undefined, {
    skip: !user || activeTab !== "pending",
  });

const { data: completedOrdersData, isLoading: completedOrdersLoading } =
  useGetMyCompletedOrdersQuery(undefined, {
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

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page when changing tabs
  };

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold mb-2">
            Please Login to View Orders
          </h2>
          <p className="text-navy/70 mb-6">
            You need to be logged in to view your orders.
          </p>
          <Button
            onClick={() => navigate("/login")}
            className="bg-terracotta hover:bg-terracotta/90"
          >
            Login
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-12 flex items-center justify-center">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  const orders = data?.orders || [];
  
  // Paginate the orders
  const indexOfLastOrder = currentPage * ORDERS_PER_PAGE;
  const indexOfFirstOrder = indexOfLastOrder - ORDERS_PER_PAGE;
  const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(orders.length / ORDERS_PER_PAGE);
  
  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-serif font-semibold mb-2">No Orders Yet</h2>
          <p className="text-navy/70 mb-6">
            {activeTab === "all" 
              ? "You haven't placed any orders yet." 
              : activeTab === "pending" 
                ? "You don't have any pending orders." 
                : "You don't have any completed orders."}
          </p>
          <Button
            onClick={() => navigate("/products")}
            className="bg-terracotta hover:bg-terracotta/90"
          >
            Shop Now
          </Button>
        </div>
      </div>
    );
  }

  // Generate page numbers for pagination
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
    <div className="container mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-6 text-center">My Orders</h1>

      <Tabs 
        defaultValue="all" 
        className="mb-8" 
        value={activeTab} 
        onValueChange={handleTabChange}
      >
        <div className="flex justify-center">
  <TabsList className="grid w-full max-w-md grid-cols-1 sm:grid-cols-3 h-auto sm:h-10 gap-1 sm:gap-0">
    <TabsTrigger
      value="all"
      className="text-xs sm:text-sm whitespace-nowrap"
    >
      All Orders
    </TabsTrigger>

    <TabsTrigger
      value="pending"
      className="text-xs sm:text-sm whitespace-nowrap"
    >
      Payment Pending
    </TabsTrigger>

    <TabsTrigger
      value="completed"
      className="text-xs sm:text-sm whitespace-nowrap"
    >
      Delivered
    </TabsTrigger>
  </TabsList>
</div>
        
        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 gap-6">
            {currentOrders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
          {renderPagination(pageNumbers, currentPage, setCurrentPage, totalPages)}
        </TabsContent>
        
        <TabsContent value="pending" className="mt-6">
          <div className="grid grid-cols-1 gap-6">
            {currentOrders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
          {renderPagination(pageNumbers, currentPage, setCurrentPage, totalPages)}
        </TabsContent>
        
        <TabsContent value="completed" className="mt-6">
          <div className="grid grid-cols-1 gap-6">
            {currentOrders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
          {renderPagination(pageNumbers, currentPage, setCurrentPage, totalPages)}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const renderPagination = (
  pageNumbers: (number | string)[],
  currentPage: number,
  setCurrentPage: (page: number) => void,
  totalPages: number
) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center mt-6">
      <nav className="flex items-center space-x-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </Button>
        
        {pageNumbers.map((pageNumber, index) => (
          <React.Fragment key={index}>
            {pageNumber === "ellipsis" ? (
              <span className="px-2">...</span>
            ) : (
              <Button
                variant={currentPage === pageNumber ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(pageNumber as number)}
              >
                {pageNumber}
              </Button>
            )}
          </React.Fragment>
        ))}
        
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
      </nav>
    </div>
  );
};

export default Orders;
