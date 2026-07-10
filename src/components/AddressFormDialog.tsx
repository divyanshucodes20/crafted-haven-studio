import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShippingAddress, ShippingAddressInput } from "@/types/types";
import {
  useAddAddressMutation,
  useEditAddressMutation,
} from "@/redux/api/userAPI";

type FormState = {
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

const empty: FormState = {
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

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: ShippingAddress | null;
  defaults?: Partial<FormState>;
  onSaved?: (addresses: ShippingAddress[]) => void;
};

const AddressFormDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  editing,
  defaults,
  onSaved,
}) => {
  const [form, setForm] = useState<FormState>(empty);
  const [addAddress, { isLoading: adding }] = useAddAddressMutation();
  const [editAddress, { isLoading: editingLoad }] = useEditAddressMutation();

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        fullName: editing.fullName,
        contactNumber: editing.contactNumber,
        addressLine1: editing.addressLine1,
        addressLine2: editing.addressLine2 || "",
        landmark: editing.landmark || "",
        city: editing.city,
        state: editing.state,
        country: editing.country,
        pinCode: editing.pinCode,
        addressType: editing.addressType,
        isDefault: editing.isDefault,
      });
    } else {
      setForm({ ...empty, ...defaults });
    }
  }, [open, editing, defaults]);

  const submit = async () => {
    if (
      !form.fullName ||
      !form.contactNumber ||
      !form.addressLine1 ||
      !form.city ||
      !form.state ||
      !form.pinCode
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      if (editing) {
        const res = await editAddress({
          addressId: editing._id,
          body: form as ShippingAddressInput,
        }).unwrap();
        toast.success(res.message || "Address updated");
        onSaved?.(res.addresses);
      } else {
        const res = await addAddress(form as ShippingAddressInput).unwrap();
        toast.success(res.message || "Address added");
        onSaved?.(res.addresses);
      }
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[95vw] max-w-lg max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden"
      >
        <DialogHeader className="px-5 pt-5 pb-3 border-b shrink-0">
          <DialogTitle>{editing ? "Edit Address" : "Add New Address"}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>Full Name *</Label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <Label>Contact Number *</Label>
              <Input
                value={form.contactNumber}
                maxLength={10}
                inputMode="numeric"
                onChange={(e) =>
                  setForm({
                    ...form,
                    contactNumber: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Address Line 1 *</Label>
              <Input
                value={form.addressLine1}
                onChange={(e) =>
                  setForm({ ...form, addressLine1: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Address Line 2</Label>
              <Input
                value={form.addressLine2}
                onChange={(e) =>
                  setForm({ ...form, addressLine2: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Landmark</Label>
              <Input
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              />
            </div>
            <div>
              <Label>Pin Code *</Label>
              <Input
                value={form.pinCode}
                inputMode="numeric"
                onChange={(e) =>
                  setForm({
                    ...form,
                    pinCode: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
            </div>
            <div>
              <Label>City *</Label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <Label>State *</Label>
              <Input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <div>
              <Label>Country</Label>
              <Input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <div>
              <Label>Address Type</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.addressType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    addressType: e.target.value as FormState["addressType"],
                  })
                }
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="isDefault"
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm({ ...form, isDefault: e.target.checked })
                }
              />
              <Label htmlFor="isDefault" className="cursor-pointer">
                Make this my default address
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className="px-5 py-3 border-t shrink-0 flex-row justify-end gap-2 bg-background">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-terracotta hover:bg-terracotta/90"
            onClick={submit}
            disabled={adding || editingLoad}
          >
            {adding || editingLoad
              ? "Saving..."
              : editing
              ? "Save Changes"
              : "Add Address"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddressFormDialog;
