import React, { useState } from "react";
import { ShoppingCart, Home, Search, LayoutDashboard, PhoneOutgoing} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { User as AppUser } from "@/types/types";
import { auth } from "../../firebase";
import { toast } from "sonner";
import { useGetHeadlineQuery } from "@/redux/api/marketingAPI";

interface NavbarProps {
  user: AppUser | null;
}

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const cartItems = useSelector((state: RootState) => state.cartReducer.cartItems);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { data: headlineData } = useGetHeadlineQuery();
  const headline = headlineData?.headline;

  const logoutHandler = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully!");
      setDropdownOpen(false);
    } catch (error) {
      toast.error("Failed to log out. Please try again.");
    }
  };

  return (
    <div className="sticky top-0 z-50">
      <nav className="bg-cream/90 backdrop-blur-md px-4 py-3 border-b border-terracotta/10">
        <div className="container mx-auto">
        {/* MOBILE HEADER - Updated layout with logo on left and no search */}
        <div className="flex items-center justify-between md:hidden">
          <Link to="/" className="text-2xl italic font-serif text-terracotta flex-shrink-0 flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 6 6 9 6 13a6 6 0 0 0 12 0c0-4-3-7-6-11z" fill="#6B8068"/></svg>
            We Flora
          </Link>

          <div className="flex items-center space-x-2 gap-1">
            <Link to="/products" className="text-navy hover:text-terracotta">
              <Search size={20} />
            </Link>
            
            <Link to="/cart" className="relative text-navy hover:text-terracotta">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {/* <Link to={"/about"} className="text-navy hover:text-terracotta">
              <InfoIcon size={20} />
            </Link> */}
            <Link to="/contact" className="text-navy hover:text-terracotta">
              <PhoneOutgoing size={20} />
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen((prev) => !prev)}>
                  <img
                    src={user.photo}
                    alt="User"
                    className="w-7 h-7 rounded-full object-cover border border-navy"
                  />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-md z-50">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-navy hover:bg-cream" onClick={() => setDropdownOpen(false)}>
                      My Profile
                    </Link>
                    <Link to="/orders" className="block px-4 py-2 text-sm text-navy hover:bg-cream" onClick={() => setDropdownOpen(false)}>
                      My Orders
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        className="block px-4 py-2 text-sm text-navy hover:bg-cream"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Admin
                      </Link>
                    )}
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
                <Button variant="default" className="text-xs px-3 py-1 h-8 bg-terracotta hover:bg-terracotta/90">Login</Button>
              </Link>
            )}
          </div>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden md:flex justify-between items-center">
          <Link to="/" className="text-3xl italic font-serif text-terracotta flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 6 6 9 6 13a6 6 0 0 0 12 0c0-4-3-7-6-11z" fill="#6B8068"/></svg>
            We Flora
          </Link>

          <div className="flex items-center space-x-8">
            <Link to="/" className="font-medium text-navy hover:text-terracotta transition-colors">
              Home
            </Link>
            <Link to="/products" className="font-medium text-navy hover:text-terracotta transition-colors">
              Shop
            </Link>
            <Link to="/about" className="font-medium text-navy hover:text-terracotta transition-colors">
              About Us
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
                  <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-md z-50">
                    <Link to="/profile" className="block px-4 py-2 text-sm text-navy hover:bg-cream" onClick={() => setDropdownOpen(false)}>
                      My Profile
                    </Link>
                    <Link to="/orders" className="block px-4 py-2 text-sm text-navy hover:bg-cream" onClick={() => setDropdownOpen(false)}>
                      My Orders
                    </Link>

                    {user.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        className="block px-4 py-2 text-sm text-navy hover:bg-cream"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <span className="flex items-center gap-2">
                          <LayoutDashboard size={14} />
                          Admin
                        </span>
                      </Link>
                    )}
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
                <Button variant="default" className="text-sm px-4 py-2 bg-terracotta hover:bg-terracotta/90">Login</Button>
              </Link>
            )}
          </div>
        </div>
        </div>
      </nav>
      {headline?.text && (
        <div
          className="w-full border-b border-sage/30 bg-sage/20 px-4 py-2 text-center text-sm font-medium text-navy"
          style={{
            backgroundColor: `color-mix(in srgb, ${headline.color} 18%, white)`,
          }}
        >
          {headline.text}
        </div>
      )}
    </div>
  );
};

export default Navbar;
