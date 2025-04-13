import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { RootState } from "@/redux/store";
import {
  calculatePrice,
  discountApplied,
  removeCartItem,
  saveShippingInfo,
  saveCoupon,
} from "@/redux/reducer/cartReducer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useNewOrderMutation } from "@/redux/api/orderAPI";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, subtotal, shippingCharges, discount, total, shippingInfo } = useSelector(
    (state: RootState) => state.cartReducer
  );
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const [couponCode, setCouponCode] = useState<string>("");
  const [isShippingOpen, setIsShippingOpen] = useState<boolean>(false);
  
  // Shipping info state with default values
  const [address, setAddress] = useState(shippingInfo.address || "");
  const [city, setCity] = useState(shippingInfo.city || "");
  const [state, setState] = useState(shippingInfo.state || "");
  const [country, setCountry] = useState(shippingInfo.country || "");
  const [pinCode, setPinCode] = useState(shippingInfo.pinCode || "");
  
  const [newOrder, { isLoading }] = useNewOrderMutation();

  useEffect(() => {
    dispatch(calculatePrice());
  }, [cartItems, dispatch]);

  const incrementHandler = (cartItem) => {
    if (cartItem.quantity < cartItem.stock) {
      dispatch(
        addToCart({
          ...cartItem,
          quantity: cartItem.quantity + 1,
        })
      );
      toast.success("Item quantity increased");
    } else {
      toast.error("You can't add more than the available stock");
    }
  };

  const decrementHandler = (cartItem) => {
    if (cartItem.quantity > 1) {
      dispatch(
        addToCart({
          ...cartItem,
          quantity: cartItem.quantity - 1,
        })
      );
      toast.success("Item quantity decreased");
    }
  };

  const removeHandler = (productId: string) => {
    dispatch(removeCartItem(productId));
    toast.success("Item removed from cart");
  };

  const applyCouponHandler = () => {
    if (!couponCode) {
      toast.error("Please enter a coupon code");
      return;
    }

    // This is a simplified coupon implementation
    if (couponCode === "FIRST10") {
      dispatch(discountApplied(subtotal * 0.1)); // 10% discount
      dispatch(saveCoupon(couponCode));
      toast.success("Coupon applied successfully!");
    } else if (couponCode === "FLAT20") {
      dispatch(discountApplied(20)); // Flat $20 discount
      dispatch(saveCoupon(couponCode));
      toast.success("Coupon applied successfully!");
    } else {
      toast.error("Invalid coupon code");
    }
  };

  const saveShippingInfoHandler = () => {
    // Validate shipping info
    if (!address || !city || !state || !country || !pinCode) {
      toast.error("Please fill all shipping details");
      return;
    }

    // Save shipping info to redux
    dispatch(
      saveShippingInfo({
        address,
        city,
        state,
        country,
        pinCode,
      })
    );

    setIsShippingOpen(false);
    toast.success("Shipping information saved!");
  };

  const checkoutHandler = async () => {
    if (!user) {
      toast.error("Please login to checkout");
      navigate("/login");
      return;
    }

    if (!address || !city || !state || !country || !pinCode) {
      toast.error("Please add shipping details");
      setIsShippingOpen(true);
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      const orderData = {
        shippingInfo,
        orderItems: cartItems,
        subtotal,
        tax: 0, // Assuming no tax for simplicity
        shippingCharges,
        discount,
        total,
        user: user._id,
        paymentStatus: "Pending", // default status
        paymentScreenShot: "", // would be added in real implementation
        paymentRefId: Math.random().toString(36).substring(2, 15), // dummy reference ID
      };

      const response = await newOrder(orderData);
      if ('data' in response) {
        toast.success("Order placed successfully!");
        navigate("/orders");
      }
    } catch (error) {
      toast.error("Failed to place order. Please try again.");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-6 py-12 flex flex-col items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-serif font-semibold mb-2">Your Cart is Empty</h2>
          <p className="text-navy/70 mb-6">Looks like you haven't added any items to your cart yet.</p>
          <Link to="/products">
            <Button className="bg-terracotta hover:bg-terracotta/90">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-8 text-center">Your Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items (Left Side) */}
        <div className="lg:col-span-2">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Cart Items ({cartItems.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex items-center justify-between border-b border-gray-100 py-4">
                  <div className="flex items-center space-x-4">
                    <img
                      src={item.photo || "/placeholder.jpg"}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div>
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-navy/60">${item.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center border rounded">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => decrementHandler(item)}
                        disabled={item.quantity <= 1}
                        className="h-8 w-8"
                      >
                        <Minus size={16} />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => incrementHandler(item)}
                        disabled={item.quantity >= item.stock}
                        className="h-8 w-8"
                      >
                        <Plus size={16} />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeHandler(item.productId)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Order Summary (Right Side) */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>Review your order details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-navy/70">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy/70">Shipping</span>
                  <span>${shippingCharges.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-600">Discount</span>
                    <span className="text-green-600">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>

                {/* Coupon Code */}
                <div className="mt-4">
                  <Label htmlFor="coupon">Coupon Code</Label>
                  <div className="flex mt-1">
                    <Input
                      id="coupon"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="rounded-r-none"
                    />
                    <Button onClick={applyCouponHandler} className="rounded-l-none">
                      Apply
                    </Button>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="mt-4">
                  <Popover open={isShippingOpen} onOpenChange={setIsShippingOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full">
                        {address ? "Edit Shipping Address" : "Add Shipping Address"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                      <div className="grid gap-4">
                        <div className="space-y-2">
                          <h4 className="font-medium">Shipping Address</h4>
                          <p className="text-sm text-navy/60">
                            Enter your shipping details to continue with checkout.
                          </p>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="col-span-3"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor="city">City</Label>
                            <Input
                              id="city"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="state">State</Label>
                            <Input
                              id="state"
                              value={state}
                              onChange={(e) => setState(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label htmlFor="country">Country</Label>
                            <Input
                              id="country"
                              value={country}
                              onChange={(e) => setCountry(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="pinCode">Pin Code</Label>
                            <Input
                              id="pinCode"
                              value={pinCode}
                              onChange={(e) => setPinCode(e.target.value)}
                            />
                          </div>
                        </div>
                        <Button onClick={saveShippingInfoHandler}>Save Address</Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={checkoutHandler} 
                className="w-full bg-terracotta hover:bg-terracotta/90"
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : "Proceed to Checkout"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
