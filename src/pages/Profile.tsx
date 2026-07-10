import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  useGetMyAddressesQuery,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} from "@/redux/api/userAPI";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader, MapPin, Pencil, Plus, Star, Trash2, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { ShippingAddress } from "@/types/types";
import AddressFormDialog from "@/components/AddressFormDialog";

const Profile: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.userReducer);
  const { data, isLoading } = useGetMyAddressesQuery();
  const [deleteAddress] = useDeleteAddressMutation();
  const [setDefault] = useSetDefaultAddressMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ShippingAddress | null>(null);

  const addresses = data?.addresses || [];

  const openAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (a: ShippingAddress) => {
    setEditing(a);
    setDialogOpen(true);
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
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-10">
      <h1 className="font-serif text-2xl md:text-4xl font-semibold mb-6 md:mb-8 text-center">
        My Profile
      </h1>

      <Tabs defaultValue="details" className="max-w-4xl mx-auto">
        <TabsList className="grid grid-cols-2 mb-6 w-full">
          <TabsTrigger value="details">Account Details</TabsTrigger>
          <TabsTrigger value="addresses">Shipping Addresses</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <UserIcon size={18} /> Account
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-6 items-center md:items-start">
              <img
                src={user?.photo}
                alt={user?.name}
                className="w-24 h-24 rounded-full object-cover border"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
                <div>
                  <Label>Name</Label>
                  <p className="text-navy break-words">{user?.name}</p>
                </div>
                <div>
                  <Label>Email</Label>
                  <p className="text-navy break-words">{user?.email}</p>
                </div>
                <div>
                  <Label>Contact</Label>
                  <p className="text-navy">{user?.contactNumber}</p>
                </div>
                <div>
                  <Label>Gender</Label>
                  <p className="text-navy capitalize">{user?.gender}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <MapPin size={18} /> Saved Addresses
              </CardTitle>
              <Button
                size="sm"
                onClick={openAdd}
                className="bg-terracotta hover:bg-terracotta/90"
              >
                <Plus size={16} className="mr-1" /> Add Address
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader className="animate-spin" />
                </div>
              ) : addresses.length === 0 ? (
                <p className="text-center text-navy/60 py-8">
                  No addresses yet. Add one to speed up checkout.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((a) => (
                    <div
                      key={a._id}
                      className="border rounded-lg p-4 space-y-2 relative"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{a.fullName}</span>
                        <Badge variant="outline" className="text-xs">
                          {a.addressType}
                        </Badge>
                        {a.isDefault && (
                          <Badge className="text-xs bg-sage hover:bg-sage">
                            Default
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-navy/70 break-words">
                        {a.addressLine1}
                        {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                        {a.landmark ? `, near ${a.landmark}` : ""}
                        <br />
                        {a.city}, {a.state} - {a.pinCode}
                        <br />
                        {a.country} · {a.contactNumber}
                      </p>
                      <div className="flex gap-2 pt-2 flex-wrap">
                        {!a.isDefault && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => makeDefault(a._id)}
                          >
                            <Star size={14} className="mr-1" /> Set default
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(a)}
                        >
                          <Pencil size={14} className="mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => remove(a._id)}
                        >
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

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        defaults={{
          fullName: user?.name || "",
          contactNumber: user?.contactNumber || "",
          isDefault: addresses.length === 0,
        }}
      />
    </div>
  );
};

export default Profile;
