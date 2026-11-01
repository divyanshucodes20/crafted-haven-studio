import { getProductPayablePrice } from "@/types/types";

type ProductPriceProps = {
  price: number;
  offerPrice?: number;
  className?: string;
};

const ProductPrice = ({ price, offerPrice, className = "" }: ProductPriceProps) => {
  const hasOffer = offerPrice !== undefined && offerPrice !== null;

  if (!hasOffer) {
    return <span className={className}>₹{price}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="text-sm text-navy/50 line-through">₹{price}</span>
      <span className="font-semibold text-terracotta">₹{getProductPayablePrice({ price, offerPrice })}</span>
    </span>
  );
};

export default ProductPrice;
