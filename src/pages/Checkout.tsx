
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFileHandler } from "6pp";
import { useNavigate } from "react-router-dom";
import { RootState } from "@/redux/store";
import { resetCart } from "@/redux/reducer/cartReducer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNewOrderMutation } from "@/redux/api/orderAPI";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Upload, AlertCircle} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { MessageResponse, OrderItemWithCustomization } from "@/types/api-types";
import { Badge } from "@/components/ui/badge";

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
  const [customizedItems, setCustomizedItems] = useState<Record<string, { name?: string; description?: string }>>({});
  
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
  
  const photos = useFileHandler("single", 50, 1);
  
  useEffect(() => {
    if (!shippingInfo.address || !shippingInfo.pinCode || !shippingCharges) {
      toast.error("Please complete cart checkout process first");
      navigate("/cart");
    }
    
    // Initialize customized items state based on cart items
    const initialCustomizedItems: Record<string, { name?: string; description?: string }> = {};
    cartItems.forEach(item => {
      if (item.isCustomized) {
        initialCustomizedItems[item.productId] = { name: "", description: "" };
      }
    });
    setCustomizedItems(initialCustomizedItems);
  }, [shippingInfo, shippingCharges, navigate, cartItems]);

  const handleCustomizedItemChange = (productId: string, field: 'name' | 'description', value: string) => {
    setCustomizedItems(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [field]: value
      }
    }));
  };

  const hasCustomizedItems = cartItems.some(item => item.isCustomized);

  const validateCustomizedItems = () => {
    const missingNames = Object.entries(customizedItems).filter(
      ([productId, data]) => data.name === "" && cartItems.find(item => item.productId === productId)?.isCustomized
    );
    
    if (missingNames.length > 0) {
      toast.error("Please provide names for all customized items");
      return false;
    }
    
    return true;
  };

  const handleConfirmOrder = async () => {
    if (!paymentRefId) {
      toast.error("Please enter payment reference ID");
      return;
    }
    if (!photos.file) {
      toast.error("Please add payment screenshot");
      return;
    }
    
    // Validate customized items if there are any
    if (hasCustomizedItems && !validateCustomizedItems()) {
      return;
    }
    
    try {
      // Create enhanced order items with customization data
      const enhancedOrderItems: OrderItemWithCustomization[] = cartItems.map(item => {
        if (item.isCustomized && customizedItems[item.productId]) {
          return {
            ...item,
            customizedUserName: customizedItems[item.productId].name,
            customizedUserDescription: customizedItems[item.productId].description || undefined
          };
        }
        return item;
      });

      const formData = new FormData();
      formData.append("paymentRefId", paymentRefId);
      formData.append("shippingInfo", JSON.stringify(shippingInfo));
      formData.append("orderItems", JSON.stringify(enhancedOrderItems));
      formData.append("subtotal", String(subtotal));
      formData.append("shippingCharges", String(shippingCharges));
      formData.append("discount", String(discount));
      formData.append("total", String(total));
      formData.append("paymentStatus", "Pending");
      formData.append("photo", photos.file);
      formData.append("user", user._id);

      const response = await newOrder({formData});
      
      if ('data' in response) {
        toast.success(response.data.message||"Order placed successfully! Payment verification is pending.");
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

                    {/* Customization fields for customizable items */}
                    {hasCustomizedItems && (
                      <div className="mt-8">
                        <h3 className="font-medium mb-4">Customization Details</h3>
                        <div className="space-y-6">
                          {cartItems.filter(item => item.isCustomized).map((item) => (
                            <div key={item.productId} className="border p-4 rounded-md">
                              <div className="flex gap-4 items-center mb-4">
                                <div className="w-16 h-16 rounded overflow-hidden">
                                  <img 
                                    src={item.photo} 
                                    alt={item.name} 
                                    className="w-full h-full object-cover" 
                                  />
                                </div>
                                <div>
                                  <h4 className="font-medium">{item.name}</h4>
                                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                </div>
                              </div>
                              
                              <div className="space-y-3">
                                <div>
                                  <Label htmlFor={`custom-name-${item.productId}`} className="text-sm">
                                    Custom Name/Text <span className="text-red-500">*</span>
                                  </Label>
                                  <Input 
                                    id={`custom-name-${item.productId}`} 
                                    placeholder="Enter name to be printed/engraved"
                                    value={customizedItems[item.productId]?.name || ''}
                                    onChange={(e) => handleCustomizedItemChange(item.productId, 'name', e.target.value)}
                                    className="mt-1"
                                    required
                                  />
                                </div>
                                
                                <div>
                                  <Label htmlFor={`custom-desc-${item.productId}`} className="text-sm">
                                    Customization Instructions (Optional)
                                  </Label>
                                  <textarea 
                                    id={`custom-desc-${item.productId}`}
                                    placeholder="Additional customization details (optional)"
                                    value={customizedItems[item.productId]?.description || ''}
                                    onChange={(e) => handleCustomizedItemChange(item.productId, 'description', e.target.value)}
                                    className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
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
                    <div>
                      <span>{item.name} × {item.quantity}</span>
                      {item.isCustomized && <Badge className="ml-1 text-xs bg-terracotta">Customized</Badge>}
                    </div>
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
                  <span>₹{shippingCharges.toFixed(2)}</span>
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
