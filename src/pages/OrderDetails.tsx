
import React from 'react';
import { useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrderDetailsQuery } from '@/redux/api/orderAPI';
import { RootState } from '@/redux/store';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  Loader,
  Package,
  Truck,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { fmtDate, orderTimelineEntries } from '@/utils/formatDate';

const statusIcons = {
  "Processing": <Clock className="text-amber-500" />,
  "Shipped": <Truck className="text-blue-500" />,
  "Delivered": <CheckCircle className="text-green-500" />,
  "Cancelled": <AlertTriangle className="text-red-500" />,
};

const getTrackingUrl = (
  deliveryPartner: "shiprocket" | "indiapost" | "delhivery",
  trackingId: string
) => {
  const encodedTrackingId = encodeURIComponent(trackingId);
  switch (deliveryPartner) {
    case "shiprocket": return `https://shiprocket.co/tracking/${encodedTrackingId}`;
    case "indiapost": return `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?consignment=${encodedTrackingId}`;
    case "delhivery": return `https://www.delhivery.com/track/package/${encodedTrackingId}`;
  }
};

const deliveryPartnerLabels = {
  shiprocket: "Shiprocket",
  indiapost: "India Post",
  delhivery: "Delhivery",
} as const;

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { data, isLoading, error } = useOrderDetailsQuery(id || '', {
    skip: !id,
  });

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
        <div className="max-w-3xl mx-auto">
          <Button
            variant="outline"
            className="mb-6"
            onClick={() => navigate('/orders')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
          </Button>
          
          <Card>
            <CardHeader className="bg-red-50 text-red-700">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                <CardTitle>Error Loading Order</CardTitle>
              </div>
              <CardDescription className="text-red-600">
                We couldn't load the order details. Please try again.
              </CardDescription>
            </CardHeader>
            <CardFooter className="pt-6">
              <Button onClick={() => navigate('/orders')}>
                Return to My Orders
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  const order = data.order;

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-3xl mx-auto">
        <Button
          variant="outline"
          className="mb-6"
          onClick={() => navigate('/orders')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
        </Button>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-8 text-center">
          Order Details
        </h1>
        
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0">
                <CardTitle className="text-lg break-all">
                  Order #{order._id.substring(order._id.length - 8)}
                </CardTitle>
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {orderTimelineEntries(order).map(({ label, date }) => (
                    <p key={label}>{label}: {date}</p>
                  ))}
                </div>
              </div>
              <div className="space-y-2 flex-shrink-0">
                <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full text-sm">
                  {statusIcons[order.status as keyof typeof statusIcons] || <Package />}
                  <span className="font-medium">Status: {order.status}</span>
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
                      Payment: {order.paymentStatus === "Completed" ? "Completed" : "Pending"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6 pt-6">
            {/* Order Items */}
            <div>
              <h3 className="font-medium mb-3 text-lg">Items</h3>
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
                    <div className="flex-grow min-w-0">
                      <h4 className="font-medium truncate">{item.name}</h4>
                      {item.size && <p className="text-xs text-navy/60">Size: {item.size}</p>}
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
              </div>
            </div>

            <Separator />

            {/* Shipping Information */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-3">Shipping Address</h3>
                <p className="text-navy/70">
                  {order.shippingInfo.address}, {order.shippingInfo.city},{" "}
                  {order.shippingInfo.state}, {order.shippingInfo.country},{" "}
                  {order.shippingInfo.pinCode}
                </p>
              </div>

              {order.status === "Shipped" && order.trackingId && order.deliveryPartner && (
                <div className="sm:col-span-2 rounded-lg border border-blue-200 bg-blue-50/70 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="mb-3 flex items-center gap-2 text-blue-950">
                        <Truck className="h-5 w-5" />
                        <h3 className="font-semibold">Shipment Tracking</h3>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p className="text-blue-900/80">
                          Delivery partner: <span className="font-semibold text-blue-950">{deliveryPartnerLabels[order.deliveryPartner]}</span>
                        </p>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-blue-900/60">Tracking ID</p>
                          <p className="mt-1 break-all font-mono text-sm font-semibold text-blue-950">{order.trackingId}</p>
                        </div>
                      </div>
                    </div>
                    <a
                      href={getTrackingUrl(order.deliveryPartner, order.trackingId)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                    >
                      Track shipment
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              )}

              {order.status === "Cancelled" && order.cancellationReason && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">
                  <p className="font-medium">Cancellation reason</p>
                  <p className="mt-1">{order.cancellationReason}</p>
                </div>
              )}
              
              {/* {order.paymentRefId && (
                <div>
                  <h3 className="font-medium mb-3">Payment Details</h3>
                  <p className="text-navy/70">
                    <span className="font-medium">Reference ID:</span> {order.paymentRefId}
                  </p>
                  {order.paymentStatus === "Pending" && (
                    <Badge variant="outline" className="mt-2 bg-amber-50 text-amber-700 border-amber-200">
                      Payment verification in progress
                    </Badge>
                  )}
                </div>
              )} */}
            </div>

            <Separator />

            {/* Order Summary */}
            <div>
              <h3 className="font-medium mb-3">Order Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-navy/70">Subtotal</span>
                  <span>₹{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy/70">Shipping</span>
                  <span>₹{order.shippingCharges.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-600">Discount</span>
                    <span className="text-green-600">
                      -₹{order.discount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-medium pt-2 border-t">
                  <span>Total</span>
                  <span>₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrderDetails;
