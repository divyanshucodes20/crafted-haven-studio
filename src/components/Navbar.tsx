
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "../../firebase";
import { User } from "@/types/types";
import { ShoppingCart, Menu, X, ChevronDown, Shield } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Props = {
  user: User | null;
};

const navItems = [
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
  { name: "Contact", path: "/contact" },
  { name: "Write Review", path: "/write-review" },
];

const Navbar = ({ user }: Props) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const { cartItems } = useSelector((state: RootState) => state.cartReducer);

  const signOutHandler = () => {
    firebaseSignOut(auth);
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="container mx-auto flex items-center justify-between p-4">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <span className="font-bold text-xl md:text-2xl text-terracotta">
            Earthenware
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="text-gray-600 hover:text-terracotta transition-colors"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-gray-600"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Right Actions */}
        <div className="hidden md:flex items-center space-x-4">
          {/* Cart */}
          <Link to="/cart" className="relative">
            <ShoppingCart
              className="text-gray-600 hover:text-terracotta transition-colors"
              size={20}
            />
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-terracotta text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </Link>

          {/* User Actions */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 flex items-center rounded-full"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.photo} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2">
                  <span className="font-medium">{user.name}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/orders" className="w-full cursor-pointer">
                    My Orders
                  </Link>
                </DropdownMenuItem>

                {user.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin/dashboard" className="w-full cursor-pointer flex items-center">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOutHandler} className="cursor-pointer">
                  Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              className="bg-terracotta hover:bg-terracotta/90"
              onClick={() => navigate("/login")}
            >
              Login
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white fixed inset-0 top-[65px] z-50 p-4">
          <nav className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-gray-600 hover:text-terracotta py-2 transition-colors"
                onClick={closeMenu}
              >
                {item.name}
              </Link>
            ))}

            <div className="py-2">
              <Link to="/cart" className="flex items-center justify-between" onClick={closeMenu}>
                <span>Cart</span>
                <div className="relative">
                  <ShoppingCart size={20} />
                  {cartItems.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-terracotta text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItems.length}
                    </span>
                  )}
                </div>
              </Link>
            </div>

            {user ? (
              <>
                <Link
                  to="/orders"
                  className="text-gray-600 hover:text-terracotta py-2 border-t transition-colors"
                  onClick={closeMenu}
                >
                  My Orders
                </Link>
                
                {user.role === "admin" && (
                  <Link
                    to="/admin/dashboard"
                    className="text-gray-600 hover:text-terracotta py-2 transition-colors flex items-center"
                    onClick={closeMenu}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
                
                <button
                  onClick={() => {
                    signOutHandler();
                    closeMenu();
                  }}
                  className="text-gray-600 hover:text-terracotta py-2 text-left transition-colors"
                >
                  Log Out
                </button>
              </>
            ) : (
              <Button
                className="bg-terracotta hover:bg-terracotta/90 w-full mt-2"
                onClick={() => {
                  navigate("/login");
                  closeMenu();
                }}
              >
                Login
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
