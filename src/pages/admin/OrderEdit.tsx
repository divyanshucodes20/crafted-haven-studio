
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useOrderDetailsQuery, useUpdateOrderMutation, useDeleteOrderMutation, useConfirmPaymentMutation } from "@/redux/api/orderAPI";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Loader, Truck } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { orderTimelineEntries } from "@/utils/formatDate";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type DeliveryPartner = "shiprocket" | "indiapost" | "delhivery";

const deliveryPartners: { value: DeliveryPartner; label: string }[] = [
  { value: "shiprocket", label: "Shiprocket" },
  { value: "indiapost", label: "India Post" },
  { value: "delhivery", label: "Delhivery" },
];

const getTrackingUrl = (deliveryPartner: DeliveryPartner, trackingId: string) => {
  const encodedTrackingId = encodeURIComponent(trackingId);
  switch (deliveryPartner) {
    case "shiprocket": return `https://shiprocket.co/tracking/${encodedTrackingId}`;
    case "indiapost": return `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?consignment=${encodedTrackingId}`;
    case "delhivery": return `https://www.delhivery.com/track/package/${encodedTrackingId}`;
  }
};

const OrderEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.userReducer);
  const userId = user?._id || "";
  
  const { data, isLoading } = useOrderDetailsQuery(id || "");
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();
  const [deleteOrder, { isLoading: isDeleting }] = useDeleteOrderMutation();
  const [confirmPayment, { isLoading: isConfirming }] = useConfirmPaymentMutation();
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isShippingDialogOpen, setIsShippingDialogOpen] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [deliveryPartner, setDeliveryPartner] = useState<DeliveryPartner>("shiprocket");
  const [cancellationReason, setCancellationReason] = useState("");

  const handleProcessOrder = async () => {
    if (!id || !userId) return;
    
    try {
      const res=await updateOrder({
        orderId: id,
        ...(order.status === "Processing" ? { trackingId: trackingId.trim(), deliveryPartner } : {}),
      }).unwrap();
      toast.success(res.message||"Order status updated successfully");
      setIsShippingDialogOpen(false);
    } catch (error) {
      toast.error(error.data.message||"Failed to update order status");
    }
  };

  const handleConfirmPayment = async () => {
    if (!id || !userId) return;
    
    try {
      const res=await confirmPayment({ orderId: id }).unwrap();
      toast.success(res.message||"Payment confirmed successfully");
    } catch (error) {
      toast.error(error.data.message||"Failed to confirm payment");
    }
  };

  const handleCancelOrder = async () => {
    if (!id || !userId) return;

    try {
      const res = await deleteOrder({
        orderId: id,
        cancellationReason: cancellationReason.trim(),
      }).unwrap();
      toast.success(res.message || "Order cancelled successfully");
      navigate("/admin/orders");
    } catch (error) {
      toast.error(error.data.message || "Failed to cancel order");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin h-8 w-8 text-terracotta" />
      </div>
    );
  }

  if (!data || !data.order) {
    return (
      <div className="text-red-500 p-4 bg-red-50 rounded-md">
        Order not found or error loading order data.
      </div>
    );
  }

  const { order } = data;
  const trackingUrl = order.trackingId && order.deliveryPartner
    ? getTrackingUrl(order.deliveryPartner, order.trackingId)
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Order Details</h1>
          <p className="text-gray-500 break-all">Order ID: {order._id}</p>
          <div className="mt-2 space-y-0.5 text-sm text-gray-500">
            {orderTimelineEntries(order).map(({ label, date }) => (
              <p key={label}>{label}: {date}</p>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => navigate("/admin/orders")}>
            Back to Orders
          </Button>
          {order.status !== "Cancelled" && (
            <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
            <CardDescription>
              {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'} in this order
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.orderItems.map((item, index) => (
              <div key={index} className="flex gap-4 py-3 border-b last:border-0">
                <div className="w-20 h-20 overflow-hidden rounded-md shrink-0">
                  <img 
                    src={item.photo} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{item.name}</p>
                    {'isCustomized' in item && item.isCustomized && (
                      <Badge className="bg-terracotta">Customized</Badge>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-500 mt-1">
                    <p>Price: ₹{item.price}</p>
                    <p>Quantity: {item.quantity}</p>
                    {'size' in item && item.size && <p>Size: <span className="font-medium">{item.size}</span></p>}
                    <p className="font-medium mt-1">Subtotal: ₹{(item.price * item.quantity).toFixed(2)}</p>
                  </div>

                  
                  {/* Customization details */}
                  {'customizedUserName' in item && item.customizedUserName && (
                    <div className="mt-2 bg-gray-50 p-2 rounded text-sm">
                      <p><span className="font-medium">Custom Name:</span> {item.customizedUserName}</p>
                      {item.customizedUserDescription && (
                        <p><span className="font-medium">Instructions:</span> {item.customizedUserDescription}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Payment Screenshot if available
            {order.paymentScreenShot && (
              <div className="mt-6">
                <h3 className="font-medium mb-2">Payment Screenshot</h3>
                <div className="border rounded-md overflow-hidden">
                  <img 
                    src={order.paymentScreenShot} 
                    alt="Payment Screenshot" 
                    className="w-full h-auto"
                  />
                </div>
                {order.paymentRefId && (
                  <p className="mt-2 text-sm">Reference ID: {order.paymentRefId}</p>
                )}
              </div>
            )} */}
          </CardContent>
        </Card>

        {/* Right column: Order Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><span className="font-medium">Name:</span> {order.user.name}</p>
                <p><span className="font-medium">Customer ID:</span> {order.user._id}</p>
              </div>
              
              <div className="mt-4">
                <h3 className="font-medium mb-1">Shipping Address</h3>
                <p>{order.shippingInfo.address}</p>
                <p>{order.shippingInfo.city}, {order.shippingInfo.state} {order.shippingInfo.pinCode}</p>
                <p>{order.shippingInfo.country}</p>
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{(order.subtotal ?? 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>₹{(order.shippingCharges ?? 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>₹{(order.tax ?? 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount:</span>
                  <span>-₹{(order.discount ?? 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold pt-2 border-t mt-2">
                  <span>Total:</span>
                  <span>₹{(order.total ?? 0).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Management */}
          <Card>
            <CardHeader>
              <CardTitle>Status Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Order Status</p>
                    <Badge 
                      className={
                        order.status === "Processing" 
                          ? "bg-yellow-100 text-yellow-800" 
                          : order.status === "Shipped" 
                            ? "bg-blue-100 text-blue-800" 
                              : order.status === "Cancelled"
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment Status</p>
                    <Badge 
                      className={
                        order.paymentStatus === "Pending" 
                          ? "bg-red-100 text-red-800" 
                          : "bg-green-100 text-green-800"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                {order.status === "Cancelled" && order.cancellationReason && (
                  <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                    <p className="font-medium">Cancellation reason</p>
                    <p className="mt-1">{order.cancellationReason}</p>
                  </div>
                )}

                {order.status === "Shipped" && order.trackingId && order.deliveryPartner && (
                  <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-900">
                    <p className="font-medium">Shipment tracking</p>
                    <p className="mt-1">{order.deliveryPartner} · {order.trackingId}</p>
                    {trackingUrl && (
                      <a href={trackingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium underline">
                        Track shipment <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-4">
                  {order.status !== "Delivered" && order.status !== "Cancelled" && (
                    <Button 
                      onClick={() => order.status === "Processing" ? setIsShippingDialogOpen(true) : handleProcessOrder()} 
                      disabled={isUpdating}
                    >
                      {isUpdating && <Loader className="h-4 w-4 animate-spin mr-2" />}
                      {order.status === "Processing" ? "Mark as Shipped" : "Mark as Delivered"}
                    </Button>
                  )}
                  
                  {order.paymentStatus === "Pending" && (
                    <Button 
                      onClick={handleConfirmPayment}
                      disabled={isConfirming}
                      variant="outline"
                    >
                      {isConfirming && <Loader className="h-4 w-4 animate-spin mr-2" />}
                      Confirm Payment
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order</AlertDialogTitle>
            <AlertDialogDescription>
              Please provide a reason for cancelling this order. The reason will be saved with the order and sent to the customer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="cancellation-reason">Cancellation reason</Label>
            <Textarea
              id="cancellation-reason"
              value={cancellationReason}
              onChange={(event) => setCancellationReason(event.target.value)}
              placeholder="Enter the reason for cancelling this order"
              rows={4}
              autoFocus
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCancelOrder();
              }}
              className="bg-red-500 hover:bg-red-600"
              disabled={isDeleting || !cancellationReason.trim()}
            >
              {isDeleting && <Loader className="h-4 w-4 animate-spin mr-2" />}
              Cancel Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {order.status !== "Cancelled" && (
        <Dialog open={isShippingDialogOpen} onOpenChange={setIsShippingDialogOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md">
          <DialogHeader>
            <DialogTitle>Ship this order</DialogTitle>
            <DialogDescription>Enter the tracking details so the customer can follow the shipment.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="tracking-id">Tracking ID</Label>
              <Input id="tracking-id" value={trackingId} onChange={(event) => setTrackingId(event.target.value)} placeholder="Enter tracking ID" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Delivery partner</Label>
              <Select value={deliveryPartner} onValueChange={(value) => setDeliveryPartner(value as DeliveryPartner)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {deliveryPartners.map((partner) => (
                    <SelectItem key={partner.value} value={partner.value}>{partner.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setIsShippingDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleProcessOrder} disabled={isUpdating || !trackingId.trim()}>
              {isUpdating ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Truck className="mr-2 h-4 w-4" />}
              Confirm shipment
            </Button>
          </DialogFooter>
        </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default OrderEdit;
