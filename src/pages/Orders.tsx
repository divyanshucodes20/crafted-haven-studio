
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useMyOrdersQuery } from "@/redux/api/orderAPI";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const { data, isLoading, error } = useMyOrdersQuery(user?._id || "", {
    skip: !user,
  });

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

  if (error || !data) {
    return (
      <div className="container mx-auto px-6 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold mb-2">
            Error Loading Orders
          </h2>
          <p className="text-navy/70 mb-6">
            We couldn't load your orders. Please try again.
          </p>
          <Button
            onClick={() => navigate("/")}
            className="bg-terracotta hover:bg-terracotta/90"
          >
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const orders = data.orders;

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-serif font-semibold mb-2">No Orders Yet</h2>
          <p className="text-navy/70 mb-6">
            You haven't placed any orders yet. Start shopping to see your orders here.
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

  return (
    <div className="container mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-8 text-center">My Orders</h1>

      <div className="grid grid-cols-1 gap-6">
        {orders.map((order) => (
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
                {/* Order Items */}
                <div>
                  <h3 className="font-medium mb-3">Items</h3>
                  <div className="space-y-4">
                    {order.orderItems.map((item, index) => (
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
                            ${item.price} × {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Shipping Information */}
                <div>
                  <h3 className="font-medium mb-3">Shipping Address</h3>
                  <p className="text-navy/70">
                    {order.shippingInfo.address}, {order.shippingInfo.city},{" "}
                    {order.shippingInfo.state}, {order.shippingInfo.country},{" "}
                    {order.shippingInfo.pinCode}
                  </p>
                </div>

                <Separator />

                {/* Order Summary */}
                <div>
                  <h3 className="font-medium mb-3">Order Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-navy/70">Subtotal</span>
                      <span>${order.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-navy/70">Shipping</span>
                      <span>${order.shippingCharges.toFixed(2)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-green-600">Discount</span>
                        <span className="text-green-600">
                          -${order.discount.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-medium pt-2 border-t">
                      <span>Total</span>
                      <span>${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-gray-50 flex justify-end">
              <Button
                variant="outline"
                className="border-terracotta text-terracotta"
                onClick={() => navigate(`/orders/${order._id}`)}
              >
                View Details
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Orders;
