
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useProductDetailsQuery } from "@/redux/api/productAPI";
import { toast } from "sonner";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { RootState } from "@/redux/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Loader } from "lucide-react";

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state: RootState) => state.cartReducer);

  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data, isLoading, error } = useProductDetailsQuery(id || "");

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-12 flex items-center justify-center">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  if (error || !data?.product) {
    return (
      <div className="container mx-auto px-6 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold mb-2">
            Product Not Found
          </h2>
          <p className="text-navy/70 mb-6">
            We couldn't find the product you're looking for.
          </p>
          <Button
            onClick={() => navigate("/products")}
            className="bg-terracotta hover:bg-terracotta/90"
          >
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const product = data.product;
  const isInCart = cartItems.some((item) => item.productId === product._id);

  const incrementQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    } else {
      toast.error(`Only ${product.stock} items available in stock`);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const addToCartHandler = () => {
    if (product.stock === 0) {
      toast.error("Product is out of stock");
      return;
    }

    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity,
        stock: product.stock,
        photo: product.photos[0].url,
      })
    );
    dispatch(calculatePrice());
    toast.success(`${product.name} added to cart!`);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.photos.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.photos.length) % product.photos.length);
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <Button
        variant="ghost"
        className="mb-6 flex items-center gap-1 hover:bg-transparent"
        onClick={() => navigate("/products")}
      >
        <ChevronLeft size={16} />
        Back to Products
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Product Images */}
        <div className="space-y-6">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">
            <img
              src={product.photos[currentImageIndex].url}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {product.photos.length > 1 && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white"
                  onClick={prevImage}
                >
                  <ArrowLeft size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white"
                  onClick={nextImage}
                >
                  <ArrowRight size={16} />
                </Button>
              </>
            )}
          </div>

          {/* Thumbnail Images */}
          {product.photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {product.photos.map((photo, index) => (
                <button
                  key={photo.public_id}
                  className={`w-20 h-20 flex-shrink-0 overflow-hidden rounded-md ${
                    currentImageIndex === index
                      ? "ring-2 ring-terracotta"
                      : "opacity-70"
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                >
                  <img
                    src={photo.url}
                    alt={`${product.name} - view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold mb-2">
              {product.name}
            </h1>
            <p className="text-sm text-navy/60 uppercase tracking-wider">
              {product.category}
            </p>

            <div className="flex items-center mt-2">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={16}
                    fill={index < product.ratings ? "currentColor" : "none"}
                    className={
                      index < product.ratings ? "text-amber-400" : "text-gray-300"
                    }
                  />
                ))}
                <span className="ml-2 text-sm text-navy/70">
                  ({product.numOfReviews} reviews)
                </span>
              </div>
            </div>

            <p className="text-2xl font-serif font-semibold text-terracotta mt-4">
              ${product.price}
            </p>
          </div>

          <Separator />

          {/* Stock Status */}
          <div>
            <p className="text-sm font-medium mb-1">Availability:</p>
            <div className="flex items-center">
              <span
                className={`inline-block w-3 h-3 rounded-full mr-2 ${
                  product.stock > 0 ? "bg-green-500" : "bg-red-500"
                }`}
              ></span>
              <span>
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Quantity:</p>
            <div className="flex items-center border rounded-md w-fit">
              <Button
                variant="ghost"
                size="icon"
                onClick={decrementQuantity}
                disabled={quantity <= 1}
                className="h-10 w-10"
              >
                <Minus size={16} />
              </Button>
              <span className="w-12 text-center">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={incrementQuantity}
                disabled={quantity >= product.stock}
                className="h-10 w-10"
              >
                <Plus size={16} />
              </Button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <div className="flex gap-3">
            <Button
              onClick={addToCartHandler}
              disabled={product.stock === 0}
              className="bg-terracotta hover:bg-terracotta/90 flex items-center gap-2 flex-1"
            >
              <ShoppingBag size={16} />
              {isInCart ? "Update Cart" : "Add to Cart"}
            </Button>
            <Button variant="outline" className="border-terracotta text-terracotta">
              <Heart size={16} />
            </Button>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-serif text-lg font-medium mb-2">Description</h3>
            <p className="text-navy/70 whitespace-pre-line">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
