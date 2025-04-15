
import React,{useState} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Instagram, Facebook, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { toast } from "sonner";

const Footer = () => {
  const [email,setEmail]=useState("");
  const handleSubscribe = () => {
   toast.success("Subscribed successfully");
    setEmail("");
  };
  return (
    <footer id="contact" className="bg-navy text-white pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-semibold">Crafted Haven</h2>
            <p className="text-white/70">
              Handmade with love and intention. Each piece tells a story and brings warmth to your space.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/whyso_crafty" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-terracotta transition-colors">
                <Instagram size={18} />
              </a>
              <a href="https://www.instagram.com/whyso_crafty" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-terracotta transition-colors">
                <Facebook size={18} />
              </a>
              <a href="https://www.instagram.com/whyso_crafty" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-terracotta transition-colors">
                <Twitter size={18} />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-serif font-medium mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {["Shop All", "About Us", "FAQs", "Shipping & Returns", "Privacy Policy", "Terms of Service"].map((link) => (
                <li key={link}>
                  <a href="/products" className="text-white/70 hover:text-terracotta transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-serif font-medium mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-white/70">
                <MapPin size={18} className="mt-1 flex-shrink-0" />
                <span>India</span>
              </li>
              <li className="flex items-center gap-3 text-white/70">
                <Mail size={18} className="flex-shrink-0" />
                <span>whysocrafty99@gmail.com</span>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-serif font-medium mb-4">Newsletter</h3>
            <p className="text-white/70 mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input 
                type="email" 
                placeholder="Your email address" 
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                value={email}
                onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
              />
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white whitespace-nowrap" onClick={handleSubscribe} 
              >
                Subscribe
              </Button>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-6 border-t border-white/10 text-white/50 text-sm text-center">
          <p>© {new Date().getFullYear()} Crafted Haven. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
