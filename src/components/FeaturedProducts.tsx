
import React, { useState, useEffect,useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAllCategoryProductsQuery, useCategoriesQuery, useLatestProductsQuery, useSearchProductsQuery } from "@/redux/api/productAPI";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingBag, ArrowLeft, ArrowRight } from "lucide-react";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselPrevious, 
  CarouselNext 
} from "@/components/ui/carousel";
import { Product } from "@/types/types";

const FeaturedProducts = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentProductIndex, setCurrentProductIndex] = useState(0);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { data: categoryData, isLoading: loadingCategories } = useCategoriesQuery("");
  const { data: latestData, isLoading: loadingLatest } = useLatestProductsQuery("");
  const { data: categoryFilteredData, isLoading: loadingFiltered } = useAllCategoryProductsQuery(
    {
      category: activeCategory !== "All" ? activeCategory : "",
    },
    { skip: activeCategory === "All" }
  );

  const loading = loadingCategories || (activeCategory === "All" ? loadingLatest : loadingFiltered);
  const allProducts = activeCategory === "All" ? latestData?.products || [] : categoryFilteredData?.products || [];
  
  // Limit to maximum 6 products
  const products = allProducts.slice(0, 6);

  // Limit to maximum 4 categories on mobile and 6 on desktop
  const maxCategories = isMobile ? 4 : 6;
  const allCategories = ["All", ...(categoryData?.categories || [])];
  const categories = allCategories.slice(0, maxCategories);
  const carouselRef = useRef(null);

  // Auto-scroll for mobile carousel
  useEffect(() => {
    if (isMobile && products.length > 1) {
      const interval = setInterval(() => {
        setCurrentProductIndex((prev) => {
          const newIndex = (prev + 1) % products.length;
          if (carouselRef.current) {
            const items = carouselRef.current.querySelectorAll('[data-carousel-item]');
            items[newIndex]?.scrollIntoView({ behavior: "smooth", inline: "center" });
          }
          return newIndex;
        });
      }, 2000);
  
      return () => clearInterval(interval);
    }
  }, [isMobile, products.length]);

  const addToCartHandler = (product:Product) => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        photo: product.photos[0]?.url || "/placeholder.jpg",
        weight: product.weight,
        isCustomized: product.isCustomized,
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

          <div className="flex flex-wrap justify-center gap-2 mt-8 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category}
                onClick={() => setActiveCategory(category)}
                variant={activeCategory === category ? "default" : "outline"}
                className={`rounded-full px-6 whitespace-nowrap ${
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
          <>
            {/* Mobile View - Carousel with single item visible */}
            {isMobile ? (
              <div className="md:hidden">
                <Carousel>
                  <CarouselContent ref={carouselRef}>
                    {products.map((product) => (
                      <CarouselItem key={product._id}data-carousel-item>
                        <Card className="border-sage/20 overflow-hidden card-hover">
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
                                <p className="text-sm text-navy/60">{product.categories.join(", ")}</p>
                              </div>
                              <span className="font-serif font-semibold text-terracotta">₹{product.price}</span>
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
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="left-1 top-1/3 z-10" />
                  <CarouselNext className="right-1 top-1/3 z-10" />
                </Carousel>
              </div>
            ) : (
              // Desktop View - Grid layout
              <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
                          <p className="text-sm text-navy/60">{product.categories.join(", ")}</p>
                        </div>
                        <span className="font-serif font-semibold text-terracotta">₹{product.price}</span>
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
          </>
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
