import React from "react";
import { ShoppingCart, Store, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store"; // update path as per your structure

const Navbar = () => {
  const cartItems = useSelector((state: RootState) => state.cartReducer.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md px-6 py-4 border-b border-terracotta/10">
      <div className="container mx-auto">
        {/* MOBILE HEADER */}
        <div className="flex items-center justify-between md:hidden mb-4">
          {/* Mobile Logo */}
          <a href="/" className="text-2xl font-serif font-bold text-terracotta">
            @WhySo_Crafty
          </a>

          {/* Mobile Icons */}
          <div className="flex items-center space-x-4 relative">
            <a href="/products" className="text-navy hover:text-terracotta">
              <Store size={22} />
            </a>
            <a href="/contact" className="text-navy hover:text-terracotta">
              <Phone size={22} />
            </a>
            <a href="/cart" className="relative text-navy hover:text-terracotta">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </a>
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex justify-between items-center">
          <div className="flex items-center">
            <a href="/" className="text-3xl font-serif font-bold text-terracotta">
              @WhySo_Crafty
            </a>
          </div>

          <div className="flex items-center space-x-8">
            <a href="/products" className="font-medium text-navy hover:text-terracotta transition-colors">
              Shop
            </a>
            <a href="/contact" className="font-medium text-navy hover:text-terracotta transition-colors">
              Contact
            </a>
            <a href="/cart">
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white flex items-center gap-2 btn-hover relative">
                <ShoppingCart size={18} />
                <span>Cart ({cartCount})</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
