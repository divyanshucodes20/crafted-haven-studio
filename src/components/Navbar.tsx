
import React, { useState } from "react";
import { Menu, X, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const navLinks = [
    { name: "Home", href: "#" },
    { name: "Shop", href: "#products" },
    { name: "About", href: "#about" },
    { name: "Reviews", href: "#testimonials" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md px-6 py-4 border-b border-terracotta/10">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center">
          <a href="#" className="text-2xl md:text-3xl font-serif font-bold text-terracotta">
            Crafted Haven
          </a>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="font-medium text-navy hover:text-terracotta transition-colors"
            >
              {link.name}
            </a>
          ))}
          <Button className="bg-terracotta hover:bg-terracotta/90 text-white flex items-center gap-2 btn-hover">
            <ShoppingCart size={18} />
            <span>Cart (0)</span>
          </Button>
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="md:hidden flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleMenu}
            className="text-navy hover:text-terracotta hover:bg-transparent"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-cream pt-20 px-6 transition-transform duration-300 ease-in-out md:hidden",
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex flex-col space-y-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xl font-medium text-navy hover:text-terracotta py-2 border-b border-sage/20"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.name}
            </a>
          ))}
          <Button className="bg-terracotta hover:bg-terracotta/90 text-white flex items-center gap-2 w-full justify-center mt-4">
            <ShoppingCart size={18} />
            <span>Cart (0)</span>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
