import React, { useState } from "react";
import { ShoppingCart, Store, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { User as AppUser } from "@/types/types";
import { auth } from "../../firebase";
import { useToast } from "@/hooks/use-toast";

interface NavbarProps {
  user: AppUser | null;
}

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const cartItems = useSelector((state: RootState) => state.cartReducer.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const toast = useToast();

  const logoutHandler = async () => {
    try {
      await signOut(auth);
      toast.toast({
        title: "Logout Successful",
        description: "You have been logged out.",
        variant: "default",
      })
      setDropdownOpen(false);
    } catch (error) {
      toast.toast({
        title: "Logout Failed",
        description: "An error occurred while logging out.",
        variant: "destructive",
      })
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md px-6 py-4 border-b border-terracotta/10">
      <div className="container mx-auto">
        {/* MOBILE HEADER */}
        <div className="flex items-center justify-between md:hidden mb-4">
          <Link to="/" className="text-2xl font-serif font-bold text-terracotta">
            @WhySo_Crafty
          </Link>

          <div className="flex items-center space-x-4 relative">
            <Link to="/products" className="text-navy hover:text-terracotta">
              <Store size={22} />
            </Link>
            <Link to="/contact" className="text-navy hover:text-terracotta">
              <Phone size={22} />
            </Link>
            <Link to="/cart" className="relative text-navy hover:text-terracotta">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen((prev) => !prev)}>
                  <img
                    src={user.photo}
                    alt="User"
                    className="w-8 h-8 rounded-full object-cover border border-navy"
                  />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-36 bg-white border rounded-md shadow-md z-50">
                    <Link
                      to="/orders"
                      className="block px-4 py-2 text-sm text-navy hover:bg-cream"
                      onClick={() => setDropdownOpen(false)}
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={logoutHandler}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-cream"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login">
                <Button className="text-xs px-3 py-1">Login</Button>
              </Link>
            )}
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex justify-between items-center">
          <Link to="/" className="text-3xl font-serif font-bold text-terracotta">
            @WhySo_Crafty
          </Link>

          <div className="flex items-center space-x-8">
            <Link to="/products" className="font-medium text-navy hover:text-terracotta transition-colors">
              Shop
            </Link>
            <Link to="/contact" className="font-medium text-navy hover:text-terracotta transition-colors">
              Contact
            </Link>
            <Link to="/cart">
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white flex items-center gap-2 btn-hover relative">
                <ShoppingCart size={18} />
                <span>Cart ({cartCount})</span>
              </Button>
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen((prev) => !prev)}>
                  <img
                    src={user.photo}
                    alt="User"
                    className="w-9 h-9 rounded-full object-cover border border-navy"
                  />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-36 bg-white border rounded-md shadow-md z-50">
                    <Link
                      to="/orders"
                      className="block px-4 py-2 text-sm text-navy hover:bg-cream"
                      onClick={() => setDropdownOpen(false)}
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={logoutHandler}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-cream"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login">
                <Button className="text-sm px-4 py-2">Login</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
