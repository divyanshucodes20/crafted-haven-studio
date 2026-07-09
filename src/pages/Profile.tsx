import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  useGetMyAddressesQuery,
  useAddAddressMutation,
  useEditAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} from "@/redux/api/userAPI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader, MapPin, Pencil, Plus, Star, Trash2, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { ShippingAddress } from "@/types/types";

type AddressFormState = {
  fullName: string;
  contactNumber: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  addressType: "Home" | "Office" | "Other";
  isDefault: boolean;
};

const emptyForm: AddressFormState = {
  fullName: "",
  contactNumber: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  country: "India",
  pinCode: "",
  addressType: "Home",
  isDefault: false,
};

const Profile: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading } = useGetMyAddressesQuery();
  const [addAddress, { isLoading: adding }] = useAddAddressMutation();
  const [editAddress, { isLoading: editing }] = useEditAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const [setDefault] = useSetDefaultAddressMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressFormState>(emptyForm);

  const addresses = data?.addresses || [];

  const openAdd = () => {
    setForm({ ...emptyForm, fullName: user?.name || "", contactNumber: user?.contactNumber || "" });
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (a: ShippingAddress) => {
    setForm({
      fullName: a.fullName,
      contactNumber: a.contactNumber,
      addressLine1: a.addressLine1,
      addressLine2: a.addressLine2 || "",
      landmark: a.landmark || "",
      city: a.city,
      state: a.state,
      country: a.country,
      pinCode: a.pinCode,
      addressType: a.addressType,
      isDefault: a.isDefault,
    });
    setEditingId(a._id);
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.fullName || !form.contactNumber || !form.addressLine1 || !form.city || !form.state || !form.pinCode) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      if (editingId) {
        const res = await editAddress({ addressId: editingId, body: form }).unwrap();
        toast.success(res.message || "Address updated");
      } else {
        const res = await addAddress(form).unwrap();
        toast.success(res.message || "Address added");
      }
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  const remove = async (id: string) => {
    try {
      const res = await deleteAddress({ addressId: id }).unwrap();
      toast.success(res.message || "Address deleted");
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  const makeDefault = async (id: string) => {
    try {
      const res = await setDefault({ addressId: id }).unwrap();
      toast.success(res.message || "Default updated");
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <h1 className="font-serif text-3xl md:text-4xl font-semibold mb-8 text-center">My Profile</h1>

      <Tabs defaultValue="details" className="max-w-4xl mx-auto">
        <TabsList className="grid grid-cols-2 mb-6">
          <TabsTrigger value="details">Account Details</TabsTrigger>
          <TabsTrigger value="addresses">Shipping Addresses</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon size={18} /> Account
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-6 items-start">
              <img src={user?.photo} alt={user?.name} className="w-24 h-24 rounded-full object-cover border" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                <div><Label>Name</Label><p className="text-navy">{user?.name}</p></div>
                <div><Label>Email</Label><p className="text-navy">{user?.email}</p></div>
                <div><Label>Contact</Label><p className="text-navy">{user?.contactNumber}</p></div>
                <div><Label>Gender</Label><p className="text-navy capitalize">{user?.gender}</p></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin size={18} /> Saved Addresses
              </CardTitle>
              <Button size="sm" onClick={openAdd} className="bg-terracotta hover:bg-terracotta/90">
                <Plus size={16} className="mr-1" /> Add Address
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8"><Loader className="animate-spin" /></div>
              ) : addresses.length === 0 ? (
                <p className="text-center text-navy/60 py-8">No addresses yet. Add one to speed up checkout.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((a) => (
                    <div key={a._id} className="border rounded-lg p-4 space-y-2 relative">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{a.fullName}</span>
                        <Badge variant="outline" className="text-xs">{a.addressType}</Badge>
                        {a.isDefault && (
                          <Badge className="text-xs bg-sage hover:bg-sage">Default</Badge>
                        )}
                      </div>
                      <p className="text-sm text-navy/70">
                        {a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ""}
                        {a.landmark ? `, near ${a.landmark}` : ""}<br />
                        {a.city}, {a.state} - {a.pinCode}<br />
                        {a.country} · {a.contactNumber}
                      </p>
                      <div className="flex gap-2 pt-2">
                        {!a.isDefault && (
                          <Button size="sm" variant="outline" onClick={() => makeDefault(a._id)}>
                            <Star size={14} className="mr-1" /> Set default
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => openEdit(a)}>
                          <Pencil size={14} className="mr-1" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => remove(a._id)}>
                          <Trash2 size={14} className="mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Address" : "Add New Address"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-1">
              <Label>Full Name *</Label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input value={form.contactNumber} maxLength={10} onChange={(e) => setForm({ ...form, contactNumber: e.target.value.replace(/\D/g, "") })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Address Line 1 *</Label>
              <Input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Address Line 2</Label>
              <Input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} />
            </div>
            <div>
              <Label>Landmark</Label>
              <Input value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} />
            </div>
            <div>
              <Label>Pin Code *</Label>
              <Input value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, "") })} />
            </div>
            <div>
              <Label>City *</Label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <Label>State *</Label>
              <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div>
              <Label>Country</Label>
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div>
              <Label>Address Type</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.addressType}
                onChange={(e) => setForm({ ...form, addressType: e.target.value as AddressFormState["addressType"] })}
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center gap-2">
              <input
                id="isDefault"
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              />
              <Label htmlFor="isDefault" className="cursor-pointer">Make this my default address</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-terracotta hover:bg-terracotta/90" onClick={submit} disabled={adding || editing}>
              {adding || editing ? "Saving..." : editingId ? "Save Changes" : "Add Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
