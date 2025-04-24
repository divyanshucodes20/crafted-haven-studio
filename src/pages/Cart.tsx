import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { RootState, server } from "@/redux/store";
import {
  calculatePrice,
  discountApplied,
  removeCartItem,
  saveShippingInfo,
  saveCoupon,
  updateShippingCharges,
} from "@/redux/reducer/cartReducer";
import { addToCart } from "@/redux/reducer/cartReducer";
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
import axios from "axios";
import { VscError } from "react-icons/vsc";
import { useGetShippingCostQuery } from "@/redux/api/orderAPI";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, subtotal, shippingCharges, discount, total, shippingInfo } = useSelector(
    (state: RootState) => state.cartReducer
  );
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const [couponCode, setCouponCode] = useState<string>("");
  const [isShippingOpen, setIsShippingOpen] = useState<boolean>(false);
  const [isValidCouponCode, setIsValidCouponCode] = useState(false);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  const [address, setAddress] = useState(shippingInfo.address || "");
  const [city, setCity] = useState(shippingInfo.city || "");
  const [state, setState] = useState(shippingInfo.state || "");
  const [country, setCountry] = useState(shippingInfo.country || "");
  const [pinCode, setPinCode] = useState(shippingInfo.pinCode || "");

  const totalWeight = cartItems.reduce((acc, item) => {
    return acc + (item.weight * item.quantity);
  }, 0);

  console.log("Total weight calculated:", totalWeight);
  console.log("Cart items with weights:", cartItems);

  useEffect(() => {
    dispatch(calculatePrice());
  }, [cartItems]);

  useEffect(() => {
    const { token: cancelToken, cancel } = axios.CancelToken.source();

    const timeOutID = setTimeout(() => {
      if (!couponCode) return;

      axios
        .get(`${server}/api/v1/payment/discount?coupon=${couponCode}`, { cancelToken })
        .then((res) => {
          dispatch(discountApplied(res.data.discount));
          dispatch(saveCoupon(couponCode));
          setIsValidCouponCode(true);
          dispatch(calculatePrice());
        })
        .catch(() => {
          dispatch(discountApplied(0));
          setIsValidCouponCode(false);
          dispatch(calculatePrice());
        });
    }, 800);

    return () => {
      clearTimeout(timeOutID);
      cancel();
    };
  }, [couponCode]);

  const incrementHandler = (cartItem) => {
    dispatch(
      addToCart({
        ...cartItem,
        quantity: cartItem.quantity + 1,
      })
    );
  };

  const decrementHandler = (cartItem) => {
    if (cartItem.quantity > 1) {
      dispatch(
        addToCart({
          ...cartItem,
          quantity: cartItem.quantity - 1,
        })
      );
    }
  };

  const removeHandler = (productId: string) => {
    dispatch(removeCartItem(productId));
    toast.success("Item removed from cart");
  };

  const saveShippingInfoHandler = () => {
    if (!address || !city || !state || !country || !pinCode) {
      toast.error("Please fill all shipping details");
      return;
    }

    if (address.trim().length < 3 || city.trim().length < 2 || pinCode.trim().length < 4) {
      toast.error("Please enter valid shipping details");
      return;
    }

    dispatch(
      saveShippingInfo({
        address,
        city,
        state,
        country,
        pinCode,
      })
    );

    setIsCalculatingShipping(true);
    setIsShippingOpen(false);
    toast.success("Calculating shipping cost...");
  };

  const { data: shippingCostData, isLoading: isLoadingShipping } = useGetShippingCostQuery(
    {
      shippingInfo: {
        destination_postal_code: Number(pinCode),
        weight: totalWeight,
      }
    },
    {
      skip: !pinCode || !address || cartItems.length === 0 || totalWeight <= 0,
    }
  );

  console.log("Shipping cost query params:", {
    destination_postal_code: Number(pinCode),
    weight: totalWeight
  });
  console.log("Shipping cost data:", shippingCostData);

  useEffect(() => {
    if (shippingCostData) {
      dispatch(updateShippingCharges(shippingCostData.rate));
      setIsCalculatingShipping(false);
    }
  }, [shippingCostData, dispatch]);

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
                      <p className="text-sm text-navy/60">₹{item.price}</p>
                      {item.weight > 0 && (
                        <p className="text-xs text-gray-500">Weight: {item.weight}kg</p>
                      )}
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
                    ) : isLoadingShipping || isCalculatingShipping ? (
                      "Calculating..."
                    ) : address && pinCode ? (
                      "Enter shipping details to calculate"
                    ) : (
                      "Add shipping address to calculate"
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

                <div className="mt-4">
                  <Label htmlFor="coupon">Coupon Code</Label>
                  <div className="flex mt-1">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    {couponCode && (
                      isValidCouponCode ? (
                        <span style={{ color: "green" }}>
                          ₹{discount} off using "{couponCode}"
                        </span>
                      ) : (
                        <span style={{ color: "red" }}>
                          Invalid Coupon <VscError />
                        </span>
                      )
                    )}
                  </div>
                </div>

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
                disabled={isCalculatingShipping || isLoadingShipping || !shippingCostData || cartItems.length === 0}
              >
                {isCalculatingShipping || isLoadingShipping ? "Calculating Shipping..." : "Proceed to Checkout"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;
