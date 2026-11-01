import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { getProductPayablePrice, Product, ProductSize, SIZE_OPTIONS } from "@/types/types";
import ProductPrice from "@/components/ProductPrice";

interface Props {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SizeSelectDialog = ({ product, open, onOpenChange }: Props) => {
  const dispatch = useDispatch();
  const [size, setSize] = useState<ProductSize | "">("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) {
      setSize("");
      setQuantity(1);
    }
  }, [open, product?._id]);

  if (!product) return null;

  const handleAdd = () => {
    if (!size) {
      toast.error("Please select a size");
      return;
    }
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: getProductPayablePrice(product),
        quantity,
        photo: product.photos[0]?.url || "/placeholder.jpg",
        isCustomized: product.isCustomized,
        size,
      })
    );
    dispatch(calculatePrice());
    toast.success(`${product.name} (Size ${size}) added to cart!`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">{product.name}</DialogTitle>
          <DialogDescription>Choose a size and quantity to add to your cart.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-4">
          <img
            src={product.photos[0]?.url || "/placeholder.jpg"}
            alt={product.name}
            className="w-24 h-24 object-cover rounded-md flex-shrink-0"
          />
          <div className="flex-1">
            <p className="text-sm text-navy/60 uppercase tracking-wider">
              {product.categories.join(", ")}
            </p>
            <p className="text-lg font-serif font-semibold text-terracotta mt-1">
              <ProductPrice price={product.price} offerPrice={product.offerPrice} />
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Select Size:</p>
          <div className="flex flex-wrap gap-2">
            {SIZE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`min-w-12 h-10 px-3 rounded-md border text-sm font-medium transition-colors ${
                  size === s
                    ? "bg-terracotta text-white border-terracotta"
                    : "bg-white text-navy border-gray-300 hover:border-terracotta"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Quantity:</p>
          <div className="flex items-center border rounded-md w-fit">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="h-10 w-10"
            >
              <Minus size={16} />
            </Button>
            <span className="w-12 text-center">{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setQuantity((q) => q + 1)}
              className="h-10 w-10"
            >
              <Plus size={16} />
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            disabled={!size}
            className="bg-terracotta hover:bg-terracotta/90 gap-2"
          >
            <ShoppingBag size={16} />
            Add to Cart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SizeSelectDialog;
