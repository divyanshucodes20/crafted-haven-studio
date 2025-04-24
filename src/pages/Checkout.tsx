import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFileHandler } from "6pp";
import { useNavigate } from "react-router-dom";
import { RootState } from "@/redux/store";
import { resetCart, updateShippingCharges } from "@/redux/reducer/cartReducer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNewOrderMutation } from "@/redux/api/orderAPI";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Upload, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { MessageResponse } from "@/types/api-types";
import { useGetShippingCostQuery } from "@/redux/api/orderAPI";

const AdminPaymentDetails = () => {
  return (
    <div className="space-y-4">
      <div className="border rounded-lg p-4 bg-gray-50">
        <h3 className="font-medium">Bank Transfer</h3>
        <div className="mt-2 space-y-2 text-sm">
          <p><span className="font-medium">Bank:</span> Global Bank</p>
          <p><span className="font-medium">Account Holder:</span> Craft Haven Ceramics</p>
          <p><span className="font-medium">Account Number:</span> 12345678901234</p>
          <p><span className="font-medium">IFSC Code:</span> GLOB0123456</p>
          <p className="text-xs text-gray-500">Please include your name and email in the transfer description</p>
        </div>
      </div>
      
      <div className="border rounded-lg p-4 bg-gray-50">
        <h3 className="font-medium">UPI Payment</h3>
        <div className="mt-2 space-y-2 text-sm">
          <p><span className="font-medium">UPI ID:</span> crafthaven@upi</p>
          <p><span className="font-medium">QR Code:</span></p>
          <div className="bg-white p-4 inline-block border">
            <div className="w-32 h-32 bg-gray-200 flex items-center justify-center text-xs text-gray-500">QR Code Image</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState<string>("payment");
  const [paymentRefId, setPaymentRefId] = useState<string>("");
  
  const { cartItems, subtotal, shippingCharges, discount, total, shippingInfo } = useSelector(
    (state: RootState) => state.cartReducer
  );
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const [newOrder, { isLoading }] = useNewOrderMutation();
  
  if (!user) {
    navigate("/login");
    return null;
  }
  
  if (cartItems.length === 0) {
    navigate("/cart");
    return null;
  }
  
  const photos=useFileHandler("single",50,1);
  
  useEffect(() => {
    if (!shippingInfo.address || !shippingInfo.pinCode || !shippingCharges) {
      toast.error("Please complete cart checkout process first");
      navigate("/cart");
    }
  }, [shippingInfo, shippingCharges, navigate]);

  const totalWeight = cartItems.reduce((acc, item) => {
    const product = item as unknown as { weight: number };
    return acc + (product.weight || 0) * item.quantity;
  }, 0);

  const { data: shippingCostData, error: shippingError } = useGetShippingCostQuery(
    {
      shippingInfo: {
        destination_postal_code: Number(shippingInfo.pinCode),
        weight: totalWeight,
      }
    },
    {
      skip: !totalWeight || !shippingInfo.pinCode || !shippingInfo.address,
    }
  );

  React.useEffect(() => {
    if (shippingCostData) {
      dispatch(updateShippingCharges(shippingCostData.rate));
    }
  }, [shippingCostData, dispatch]);

  const handleConfirmOrder = async () => {
    if (!paymentRefId) {
      toast.error("Please enter payment reference ID");
      return;
    }
    if (!photos.file) {
      toast.error("Please add payment screenshot");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("paymentRefId", paymentRefId);
      formData.append("shippingInfo", JSON.stringify(shippingInfo));
      formData.append("orderItems", JSON.stringify(cartItems));
      formData.append("subtotal", String(subtotal));
      formData.append("shippingCharges", String(shippingCharges));
      formData.append("discount", String(discount));
      formData.append("total", String(total));
      formData.append("paymentStatus", "Pending");
      formData.append("photo", photos.file);
      formData.append("user", user._id);

      const response = await newOrder({formData});
      
      if ('data' in response) {
        toast.success("Order placed successfully! Payment verification is pending.");
        dispatch(resetCart());
        navigate("/orders");
      } else {
        const error = response.error as FetchBaseQueryError;
        const messageResponse = error.data as MessageResponse;
        toast.error(messageResponse.message);
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  };
  
  return (
    <div className="container mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-8 text-center">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="payment">Payment Details</TabsTrigger>
              <TabsTrigger value="confirmation">Payment Confirmation</TabsTrigger>
            </TabsList>
            
            <TabsContent value="payment" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Payment Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-navy/70">
                    Please make the payment using one of the methods below and then proceed to the next step.
                  </p>
                  
                  <AdminPaymentDetails />
                </CardContent>
                <CardFooter>
                  <Button 
                    onClick={() => setActiveTab("confirmation")} 
                    className="w-full bg-terracotta hover:bg-terracotta/90"
                  >
                    Next: Confirm Payment
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="confirmation" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    <span>Payment Confirmation</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Important</AlertTitle>
                    <AlertDescription>
                      Please provide your payment reference ID and upload a screenshot of your payment for verification.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="paymentRef">Payment Reference ID</Label>
                      <Input 
                        id="paymentRef" 
                        placeholder="Enter transaction ID/reference number" 
                        value={paymentRefId}
                        onChange={(e) => setPaymentRefId(e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="screenshot">Payment Screenshot</Label>
                      <div className="mt-1">
                        <Input 
                          id="screenshot" 
                          type="file" 
                          accept="image/*"
                          onChange={photos.changeHandler}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab("payment")}
                    className="w-full sm:w-auto"
                  >
                    Back to Payment Details
                  </Button>
                  <Button 
                    onClick={handleConfirmOrder} 
                    className="w-full sm:w-auto bg-terracotta hover:bg-terracotta/90"
                    disabled={isLoading || !paymentRefId || !photos.file}
                  >
                    {isLoading ? "Processing..." : "Place Order"}
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              
              <Separator className="my-4" />
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-navy/70">Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy/70">Shipping</span>
                  <span>
                    {shippingCostData ? (
                      <>
                        ₹{shippingCostData.rate.toFixed(2)}
                        <span className="text-xs text-gray-500 block">
                          (Delivery in {shippingCostData.estimated_delivery_days} days via {shippingCostData.courier})
                        </span>
                      </>
                    ) : shippingError ? (
                      <span className="text-red-500">Error calculating shipping</span>
                    ) : (
                      "Calculating..."
                    )}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-600">Discount</span>
                    <span className="text-green-600">-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium mb-2">Shipping To</h3>
                <div className="text-sm text-navy/70">
                  <p>{shippingInfo.address}</p>
                  <p>{shippingInfo.city}, {shippingInfo.state}</p>
                  <p>{shippingInfo.country}, {shippingInfo.pinCode}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
