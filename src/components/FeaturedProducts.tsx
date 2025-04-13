
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useCategoriesQuery, useLatestProductsQuery, useSearchProductsQuery } from "@/redux/api/productAPI";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingBag } from "lucide-react";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { toast } from "sonner";

const FeaturedProducts = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: categoryData, isLoading: loadingCategories } = useCategoriesQuery("");
  const { data: latestData, isLoading: loadingLatest } = useLatestProductsQuery("");
  const { data: categoryFilteredData, isLoading: loadingFiltered } = useSearchProductsQuery(
    {
      search: "",
      page: 1,
      category: activeCategory !== "All" ? activeCategory : "",
      price: 1000, // max price
      sort: "",
    },
    { skip: activeCategory === "All" }
  );
  

  const loading = loadingCategories || (activeCategory === "All" ? loadingLatest : loadingFiltered);
  const products = activeCategory === "All" ? latestData?.products || [] : categoryFilteredData?.products || [];

  const categories = ["All", ...(categoryData?.categories || [])];

  const addToCartHandler = (product) => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        stock: product.stock,
        photo: product.photos[0]?.url || "/placeholder.jpg",
      })
    );
    dispatch(calculatePrice());
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <section id="products" className="section bg-cream relative">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-4">Featured Creations</h2>
          <p className="text-navy/70 max-w-2xl mx-auto">
            Each item is lovingly crafted by hand, ensuring that no two pieces are exactly alike.
            Discover something truly special for your home or as a meaningful gift.
          </p>

          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {categories.map((category) => (
              <Button
                key={category}
                onClick={() => setActiveCategory(category)}
                variant={activeCategory === category ? "default" : "outline"}
                className={`rounded-full px-6 ${
                  activeCategory === category 
                    ? "bg-terracotta hover:bg-terracotta/90" 
                    : "border-sage text-navy hover:border-terracotta"
                }`}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center text-navy">Loading products...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <Card key={product._id} className="border-sage/20 overflow-hidden card-hover">
                <div className="relative h-64 overflow-hidden">
                  <img 
                    src={product.photos[0]?.url || "/placeholder.jpg"}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  <button className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors">
                    <Heart size={18} className="text-navy hover:text-coral transition-colors" />
                  </button>
                </div>
                <CardContent className="p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-serif font-medium text-lg mb-1">{product.name}</h3>
                      <p className="text-sm text-navy/60">{product.category}</p>
                    </div>
                    <span className="font-serif font-semibold text-terracotta">${product.price}</span>
                  </div>
                  <Button 
                    className="w-full mt-4 gap-2 bg-sage hover:bg-sage/90 text-white"
                    onClick={() => addToCartHandler(product)}
                  >
                    <ShoppingBag size={16} />
                    Add to Cart
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full mt-2 border-terracotta text-terracotta hover:bg-terracotta/5"
                    onClick={() => navigate(`/products/${product._id}`)}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Button
            onClick={() => navigate("/products")}
            className="px-8 py-6 font-medium bg-white border border-terracotta text-terracotta hover:bg-terracotta/5"
          >
            View All Products
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
