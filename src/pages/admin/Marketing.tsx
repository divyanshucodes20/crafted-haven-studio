import { FormEvent, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { Loader, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAllProductsQuery, useCategoriesQuery } from "@/redux/api/productAPI";
import {
  useCreateOfferMutation,
  useDeleteHeadlineMutation,
  useDeleteOfferMutation,
  useGetHeadlineQuery,
  useGetOffersQuery,
  useSaveHeadlineMutation,
  useUpdateHeadlineMutation,
  useUpdateOfferMutation,
} from "@/redux/api/marketingAPI";
import { productAPI } from "@/redux/api/productAPI";
import { Offer, OfferInput, OfferScope, OfferType } from "@/types/api-types";

type OfferForm = Omit<OfferInput, "product" | "category"> & {
  product: string;
  category: string;
};

const emptyOffer: OfferForm = {
  name: "",
  type: "percentage",
  amount: 0,
  scope: "all",
  product: "",
  category: "",
  startsAt: "",
  endsAt: "",
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error && "data" in error) {
    const data = (error as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return fallback;
};

const Marketing = () => {
  const dispatch = useDispatch();
  const { data: offersData, isLoading: loadingOffers, isError: offersError } = useGetOffersQuery();
  const { data: productsData } = useAllProductsQuery();
  const { data: categoriesData } = useCategoriesQuery("");
  const { data: headlineData, isLoading: loadingHeadline } = useGetHeadlineQuery();
  const [createOffer, { isLoading: creating }] = useCreateOfferMutation();
  const [updateOffer, { isLoading: updating }] = useUpdateOfferMutation();
  const [deleteOffer, { isLoading: deleting }] = useDeleteOfferMutation();
  const [saveHeadline, { isLoading: savingHeadline }] = useSaveHeadlineMutation();
  const [updateHeadline, { isLoading: updatingHeadline }] = useUpdateHeadlineMutation();
  const [deleteHeadline, { isLoading: deletingHeadline }] = useDeleteHeadlineMutation();
  const [offer, setOffer] = useState<OfferForm>(emptyOffer);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [headlineText, setHeadlineText] = useState("");
  const [headlineColor, setHeadlineColor] = useState("#ff6600");

  const products = productsData?.products || [];
  const categories = useMemo(() => categoriesData?.categories || [], [categoriesData]);
  const offers = offersData?.offers || [];

  useEffect(() => {
    if (headlineData?.headline) {
      setHeadlineText(headlineData.headline.text);
      setHeadlineColor(headlineData.headline.color);
    }
  }, [headlineData]);

  const updateOfferField = <K extends keyof OfferForm>(key: K, value: OfferForm[K]) => {
    setOffer((current) => ({ ...current, [key]: value }));
  };

  const resetOffer = () => {
    setOffer(emptyOffer);
    setEditingId(null);
  };

  const submitOffer = async (event: FormEvent) => {
    event.preventDefault();
    if (!offer.name.trim() || offer.amount <= 0) {
      toast.error("Enter an offer name and a discount amount.");
      return;
    }
    if (offer.type === "percentage" && offer.amount > 100) {
      toast.error("Percentage discounts must be between 0 and 100.");
      return;
    }
    if (offer.scope === "product" && !offer.product) {
      toast.error("Select a product for a product offer.");
      return;
    }
    if (offer.scope === "category" && !offer.category) {
      toast.error("Select a category for a category offer.");
      return;
    }

    const body: OfferInput = {
      name: offer.name.trim(),
      type: offer.type,
      amount: offer.amount,
      scope: offer.scope,
      ...(offer.scope === "product" ? { product: offer.product } : {}),
      ...(offer.scope === "category" ? { category: offer.category } : {}),
      ...(offer.startsAt ? { startsAt: new Date(offer.startsAt).toISOString() } : {}),
      ...(offer.endsAt ? { endsAt: new Date(offer.endsAt).toISOString() } : {}),
    };

    try {
      if (editingId) await updateOffer({ id: editingId, body }).unwrap();
      else await createOffer(body).unwrap();
      dispatch(productAPI.util.invalidateTags(["product"]));
      toast.success(editingId ? "Offer updated." : "Offer created.");
      resetOffer();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save offer."));
    }
  };

  const editOffer = (item: Offer) => {
    setEditingId(item._id);
    setOffer({
      name: item.name,
      type: item.type,
      amount: item.amount,
      scope: item.scope,
      product: item.product || "",
      category: item.category || "",
      startsAt: item.startsAt ? item.startsAt.slice(0, 16) : "",
      endsAt: item.endsAt ? item.endsAt.slice(0, 16) : "",
    });
  };

  const removeOffer = async (id: string) => {
    try {
      await deleteOffer(id).unwrap();
      dispatch(productAPI.util.invalidateTags(["product"]));
      toast.success("Offer deleted.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete offer."));
    }
  };

  const submitHeadline = async (event: FormEvent) => {
    event.preventDefault();
    if (!headlineText.trim() || !headlineColor.trim()) {
      toast.error("Enter headline text and a color.");
      return;
    }
    try {
      const mutation = headlineData?.headline ? updateHeadline : saveHeadline;
      await mutation({ text: headlineText.trim(), color: headlineColor.trim() }).unwrap();
      toast.success("Homepage headline saved.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save headline."));
    }
  };

  const removeHeadline = async () => {
    try {
      await deleteHeadline().unwrap();
      setHeadlineText("");
      toast.success("Homepage headline deleted.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete headline."));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Marketing</h1>
        <p className="text-navy/70">Manage product offers and the homepage announcement.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Homepage Headline</CardTitle></CardHeader>
        <CardContent>
          {loadingHeadline ? <Loader className="animate-spin" /> : (
            <form onSubmit={submitHeadline} className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto] items-end">
              <div><Label htmlFor="headline">Text</Label><Input id="headline" value={headlineText} onChange={(e) => setHeadlineText(e.target.value)} placeholder="Free shipping on orders above ₹999" /></div>
              <div><Label htmlFor="headlineColor">Color</Label><div className="flex gap-2"><Input id="headlineColor" type="color" value={headlineColor.startsWith("#") ? headlineColor : "#ff6600"} onChange={(e) => setHeadlineColor(e.target.value)} className="w-14 p-1" /><Input value={headlineColor} onChange={(e) => setHeadlineColor(e.target.value)} placeholder="#ff6600" /></div></div>
              <div className="flex gap-2"><Button type="submit" disabled={savingHeadline || updatingHeadline}>{savingHeadline || updatingHeadline ? "Saving..." : "Save Headline"}</Button>{headlineData?.headline && <Button type="button" variant="outline" onClick={removeHeadline} disabled={deletingHeadline}>Delete</Button>}</div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{editingId ? "Edit Offer" : "Create Offer"}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submitOffer} className="grid gap-4 md:grid-cols-2">
            <div><Label htmlFor="offerName">Name</Label><Input id="offerName" value={offer.name} onChange={(e) => updateOfferField("name", e.target.value)} /></div>
            <div><Label htmlFor="offerAmount">Discount amount</Label><Input id="offerAmount" type="number" min="0" max={offer.type === "percentage" ? 100 : undefined} value={offer.amount} onChange={(e) => updateOfferField("amount", Number(e.target.value))} /></div>
            <div><Label>Type</Label><select className="w-full rounded-md border p-2" value={offer.type} onChange={(e) => updateOfferField("type", e.target.value as OfferType)}><option value="percentage">Percentage</option><option value="fixed">Fixed</option></select></div>
            <div><Label>Scope</Label><select className="w-full rounded-md border p-2" value={offer.scope} onChange={(e) => updateOfferField("scope", e.target.value as OfferScope)}><option value="all">All products</option><option value="category">Category</option><option value="product">Product</option></select></div>
            {offer.scope === "category" && <div><Label>Category</Label><select className="w-full rounded-md border p-2" value={offer.category} onChange={(e) => updateOfferField("category", e.target.value)}><option value="">Select category</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>}
            {offer.scope === "product" && <div><Label>Product</Label><select className="w-full rounded-md border p-2" value={offer.product} onChange={(e) => updateOfferField("product", e.target.value)}><option value="">Select product</option>{products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}</select></div>}
            <div><Label>Starts at (optional)</Label><Input type="datetime-local" value={offer.startsAt} onChange={(e) => updateOfferField("startsAt", e.target.value)} /></div>
            <div><Label>Ends at (optional)</Label><Input type="datetime-local" value={offer.endsAt} onChange={(e) => updateOfferField("endsAt", e.target.value)} /></div>
            <div className="flex gap-2"><Button type="submit" disabled={creating || updating}><Plus size={16} className="mr-1" />{creating || updating ? "Saving..." : editingId ? "Update Offer" : "Create Offer"}</Button>{editingId && <Button type="button" variant="outline" onClick={resetOffer}>Cancel</Button>}</div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Offers</CardTitle></CardHeader>
        <CardContent>
          {loadingOffers ? <Loader className="animate-spin" /> : offersError ? <p className="text-red-500">Unable to load offers.</p> : offers.length === 0 ? <p className="text-navy/60">No offers yet.</p> : <div className="space-y-3">{offers.map((item) => <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3"><div><p className="font-medium">{item.name}</p><p className="text-sm text-navy/60">{item.amount}{item.type === "percentage" ? "%" : " ₹"} · {item.scope}{item.category ? ` · ${item.category}` : ""}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => editOffer(item)}><Pencil size={14} /></Button><Button size="sm" variant="outline" className="text-red-500" onClick={() => removeOffer(item._id)} disabled={deleting}><Trash2 size={14} /></Button></div></div>)}</div>}
        </CardContent>
      </Card>
    </div>
  );
};

export default Marketing;
