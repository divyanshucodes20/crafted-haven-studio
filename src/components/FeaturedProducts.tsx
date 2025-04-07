
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingBag } from "lucide-react";

const categories = ["All", "Pottery", "Textiles", "Jewelry", "Home Decor"];

const products = [
  {
    id: 1,
    name: "Hand-Thrown Ceramic Vase",
    price: 85,
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=1000",
    category: "Pottery",
    bestseller: true
  },
  {
    id: 2,
    name: "Hand-Woven Wall Hanging",
    price: 120,
    image: "https://images.unsplash.com/photo-1601612628452-9e99ced43524?auto=format&fit=crop&q=80&w=1000",
    category: "Textiles",
    bestseller: false
  },
  {
    id: 3,
    name: "Handmade Silver Earrings",
    price: 64,
    image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=1000",
    category: "Jewelry",
    bestseller: true
  },
  {
    id: 4,
    name: "Wooden Serving Bowl",
    price: 95,
    image: "https://images.unsplash.com/photo-1607434472257-d9f8e57a643d?auto=format&fit=crop&q=80&w=1000",
    category: "Home Decor",
    bestseller: false
  },
  {
    id: 5,
    name: "Hand-Painted Silk Scarf",
    price: 78,
    image: "https://images.unsplash.com/photo-1606293926075-69a00fe53987?auto=format&fit=crop&q=80&w=1000",
    category: "Textiles",
    bestseller: false
  },
  {
    id: 6,
    name: "Ceramic Dinner Plates Set",
    price: 140,
    image: "https://images.unsplash.com/photo-1531829039722-d3fb3e705a4b?auto=format&fit=crop&q=80&w=1000",
    category: "Pottery",
    bestseller: true
  },
];

const FeaturedProducts = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  
  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(product => product.category === activeCategory);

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
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="border-sage/20 overflow-hidden card-hover">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
                {product.bestseller && (
                  <Badge className="absolute top-3 left-3 bg-coral text-white">
                    Bestseller
                  </Badge>
                )}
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
                <Button className="w-full mt-4 gap-2 bg-sage hover:bg-sage/90 text-white">
                  <ShoppingBag size={16} />
                  Add to Cart
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button className="px-8 py-6 font-medium bg-white border border-terracotta text-terracotta hover:bg-terracotta/5">
            View All Products
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
