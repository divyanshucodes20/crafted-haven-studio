import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "@/redux/store";
import { resetCart, saveShippingInfo } from "@/redux/reducer/cartReducer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNewOrderMutation } from "@/redux/api/orderAPI";
import { useGetMyAddressesQuery } from "@/redux/api/userAPI";
import { toast } from "sonner";
import { MapPin, Loader, Plus, MapPinPlus } from "lucide-react";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { MessageResponse } from "@/types/api-types";
import { Badge } from "@/components/ui/badge";
import { ShippingAddress } from "@/types/types";
import AddressFormDialog from "@/components/AddressFormDialog";
import OrderSuccessDialog from "@/components/OrderSuccessDialog";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [customizedItems, setCustomizedItems] = useState<
    Record<string, { name?: string; description?: string }>
  >({});
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<ShippingAddress | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | undefined>();

  const { cartItems, subtotal, discount, total, coupon } = useSelector(
    (state: RootState) => state.cartReducer
  );
  const { user } = useSelector((state: RootState) => state.userReducer);

  const { data: addressData, isLoading: loadingAddresses } = useGetMyAddressesQuery();
  const [newOrder, { isLoading }] = useNewOrderMutation();

  const addresses = useMemo(() => addressData?.addresses || [], [addressData]);

  useEffect(() => {
    if (!user) navigate("/login");
    else if (cartItems.length === 0 && !successOpen) navigate("/cart");
  }, [user, cartItems.length, navigate, successOpen]);

  useEffect(() => {
    if (addresses.length && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def._id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    const initial: Record<string, { name?: string; description?: string }> = {};
    cartItems.forEach((item) => {
      if (item.isCustomized) initial[item.productId] = { name: "", description: "" };
    });
    setCustomizedItems(initial);
  }, [cartItems]);

  const handleCustomizedItemChange = (
    productId: string,
    field: "name" | "description",
    value: string
  ) => {
    setCustomizedItems((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));
  };

  const hasCustomizedItems = cartItems.some((item) => item.isCustomized);

  const validateCustomizedItems = () => {
    const missing = Object.entries(customizedItems).filter(
      ([pid, d]) =>
        (!d.name || d.name.trim() === "") &&
        cartItems.find((i) => i.productId === pid)?.isCustomized
    );
    if (missing.length > 0) {
      toast.error("Please provide names for all customized items");
      return false;
    }
    return true;
  };

  const toLegacyShippingInfo = (a: ShippingAddress) => ({
    address: [a.addressLine1, a.addressLine2, a.landmark].filter(Boolean).join(", "),
    city: a.city,
    state: a.state,
    country: a.country,
    pinCode: a.pinCode,
    fullName: a.fullName,
    contactNumber: a.contactNumber,
  });

  const openAddAddress = () => {
    setEditingAddress(null);
    setAddressDialogOpen(true);
  };

  const handleAddressSaved = (list: ShippingAddress[]) => {
    // Auto-select newly added / default address
    const def = list.find((a) => a.isDefault) || list[list.length - 1];
    if (def) setSelectedAddressId(def._id);
  };

  const handlePlaceOrder = async () => {
    const selected = addresses.find((a) => a._id === selectedAddressId);
    if (!selected) {
      toast.error("Please select a shipping address");
      return;
    }
    if (hasCustomizedItems && !validateCustomizedItems()) return;

    try {
      const enhancedOrderItems = cartItems.map((item) => {
        const orderItem = {
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
        };
        if (item.isCustomized && customizedItems[item.productId]) {
          return {
            ...orderItem,
            isCustomized: true,
            customizedUserName: customizedItems[item.productId].name,
            customizedUserDescription: customizedItems[item.productId].description || undefined,
          };
        }
        return orderItem;
      });

      const shippingInfo = toLegacyShippingInfo(selected);
      dispatch(saveShippingInfo({ ...shippingInfo, pinCode: Number(shippingInfo.pinCode) }));

      const formData = new FormData();
      formData.append("shippingInfo", JSON.stringify(shippingInfo));
      formData.append("orderItems", JSON.stringify(enhancedOrderItems));
      formData.append("couponCode", coupon || "");
      // formData.append("subtotal", String(subtotal));
      // formData.append("shippingCharges", "0");
      // formData.append("total", String(total));
      // formData.append("user", user!._id);

      const response = await newOrder({ formData });

      if (response.data?.success) {
        const orderId = response.data.orderId;
        setPlacedOrderId(orderId);
        setSuccessOpen(true);
        // dispatch(resetCart());
      } else {
        const error = response.error as FetchBaseQueryError;
        const msg = error.data as MessageResponse;
        toast.error(msg?.message || "Failed to place order");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  if (!user) return null;
  if (cartItems.length === 0 && !successOpen) return null;

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-10">
      <h1 className="font-serif text-2xl md:text-4xl font-semibold mb-6 md:mb-8 text-center">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <MapPin size={18} /> Delivery Address
              </CardTitle>
              {addresses.length > 0 && (
                <Button size="sm" variant="outline" onClick={openAddAddress}>
                  <Plus size={14} className="mr-1" /> Add New
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {loadingAddresses ? (
                <div className="flex justify-center py-8">
                  <Loader className="animate-spin" />
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-8 flex flex-col items-center gap-3">
                  <MapPinPlus size={40} className="text-terracotta/70" />
                  <p className="text-navy/70">You have no saved addresses yet.</p>
                  <Button
                    onClick={openAddAddress}
                    className="bg-terracotta hover:bg-terracotta/90"
                  >
                    <Plus size={16} className="mr-1" /> Add Shipping Address
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <label
                      key={a._id}
                      className={`flex gap-3 border rounded-lg p-3 md:p-4 cursor-pointer transition-colors ${
                        selectedAddressId === a._id
                          ? "border-terracotta bg-terracotta/5"
                          : "hover:border-sage"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === a._id}
                        onChange={() => setSelectedAddressId(a._id)}
                        className="mt-1 accent-terracotta"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{a.fullName}</span>
                          <Badge variant="outline" className="text-xs">
                            {a.addressType}
                          </Badge>
                          {a.isDefault && (
                            <Badge className="text-xs bg-sage hover:bg-sage">Default</Badge>
                          )}
                        </div>
                        <p className="text-sm text-navy/70 mt-1 break-words">
                          {a.addressLine1}
                          {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                          {a.landmark ? `, near ${a.landmark}` : ""}, {a.city}, {a.state} -{" "}
                          {a.pinCode}
                        </p>
                        <p className="text-sm text-navy/60 mt-1">Phone: {a.contactNumber}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {hasCustomizedItems && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base md:text-lg">Customization Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems
                  .filter((i) => i.isCustomized)
                  .map((item) => (
                    <div key={item.productId} className="border p-4 rounded-md">
                      <div className="flex gap-4 items-center mb-4">
                        <img
                          src={item.photo}
                          alt={item.name}
                          className="w-16 h-16 rounded object-cover"
                        />
                        <div>
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm">
                            Custom Name / Text <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            placeholder="Enter name / text for this piece"
                            value={customizedItems[item.productId]?.name || ""}
                            onChange={(e) =>
                              handleCustomizedItemChange(item.productId, "name", e.target.value)
                            }
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Instructions (Optional)</Label>
                          <textarea
                            placeholder="Any additional details..."
                            value={customizedItems[item.productId]?.description || ""}
                            onChange={(e) =>
                              handleCustomizedItemChange(
                                item.productId,
                                "description",
                                e.target.value
                              )
                            }
                            className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {cartItems.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex justify-between text-sm gap-2"
                  >
                    <div className="min-w-0 truncate">
                      <span className="truncate">{item.name} × {item.quantity}</span>
                      {item.size && <span className="ml-1 text-navy/60">({item.size})</span>}
                      {item.isCustomized && (
                        <Badge className="ml-1 text-xs bg-terracotta">Customized</Badge>
                      )}
                    </div>

                    <span className="whitespace-nowrap">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-navy/70">Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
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
            </CardContent>
            <CardFooter>
              <Button
                onClick={handlePlaceOrder}
                className="w-full bg-terracotta hover:bg-terracotta/90"
                disabled={isLoading || !selectedAddressId}
              >
                {isLoading ? "Placing Order..." : "Place Order"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <AddressFormDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        editing={editingAddress}
        defaults={{
          fullName: user?.name || "",
          contactNumber: user?.contactNumber || "",
          isDefault: addresses.length === 0,
        }}
        onSaved={handleAddressSaved}
      />

    <OrderSuccessDialog
  open={successOpen}
  onOpenChange={setSuccessOpen}
  orderId={placedOrderId}
  onViewOrders={() => {
    dispatch(resetCart());
    setSuccessOpen(false);
  }}
  onViewThisOrder={() => {
    dispatch(resetCart());
    setSuccessOpen(false);
  }}
  onContinueShopping={() => {
    dispatch(resetCart());
    setSuccessOpen(false);
  }}
  onClose={() => {
    dispatch(resetCart());
    setSuccessOpen(false);
    navigate("/products");
  }}
/>
    </div>
  );
};

export default Checkout;
