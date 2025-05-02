
import React from "react";
import { Button } from "@/components/ui/button";

const AboutUs = () => {
  return (
    <main className="container mx-auto px-4 py-12">
      <section className="mb-16">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="lg:w-1/2">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-terracotta mb-6">About WhySo_Crafty</h1>
            <p className="text-lg mb-6 text-navy/80">
              Where art meets functionality, our handcrafted items bring a touch of personality to your space. 
              Explore our collection of resin art, decorative pieces, and gifts that reflect our 
              passion for creativity and quality.
            </p>
            <p className="text-lg mb-6 text-navy/80">
              Each piece is a labor of love, carefully crafted to bring beauty and uniqueness to your home. 
              Browse our selection of handcrafted resin art, decorative items, and gifts that are sure to impress.
            </p>
            <p className="text-lg mb-8 text-navy/80">
              Discover the beauty of slow craftsmanship in our handcrafted items. From resin art to decorative pieces, 
              each item is carefully designed and crafted to bring a touch of elegance and sophistication to your space.
            </p>
            <Button className="bg-terracotta hover:bg-terracotta/90">Shop Our Collection</Button>
          </div>
          <div className="lg:w-1/2">
            <div className="relative">
              <div className="absolute inset-0 -rotate-3 bg-terracotta/10 rounded-lg"></div>
              <img 
                src="https://images.unsplash.com/photo-1602409339188-95d178a611a3?auto=format&fit=crop&q=80&w=1000"
                alt="Craftsperson working" 
                className="relative z-10 rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-3xl font-serif font-semibold mb-8 text-center">Our Mission</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-cream/50 p-6 rounded-lg shadow-sm">
            <h3 className="text-xl font-serif font-medium mb-3 text-terracotta">Quality Craftsmanship</h3>
            <p className="text-navy/70">We believe in creating pieces that stand the test of time, using techniques passed down through generations and materials of the highest quality.</p>
          </div>
          <div className="bg-cream/50 p-6 rounded-lg shadow-sm">
            <h3 className="text-xl font-serif font-medium mb-3 text-terracotta">Sustainable Practices</h3>
            <p className="text-navy/70">We're committed to minimizing our environmental footprint by using eco-friendly materials and sustainable practices throughout our production process.</p>
          </div>
          <div className="bg-cream/50 p-6 rounded-lg shadow-sm">
            <h3 className="text-xl font-serif font-medium mb-3 text-terracotta">Supporting Artisans</h3>
            <p className="text-navy/70">Every purchase supports a community of skilled artisans who pour their heart and soul into creating beautiful, functional pieces for your home.</p>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <h2 className="text-3xl font-serif font-semibold mb-8 text-center">Our Story</h2>
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <img 
              src="https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&q=80&w=1000"
              alt="Craft workshop" 
              className="rounded-lg shadow-lg"
            />
          </div>
          <div className="md:w-1/2">
            <h3 className="text-2xl font-serif font-medium mb-4 text-terracotta">From Passion to Profession</h3>
            <p className="text-navy/80 mb-4">
              WhySo_Crafty began as a small home-based operation in 2018, born out of a lifelong passion for creating beautiful, handcrafted items. What started as a hobby quickly grew into something more as friends and family began requesting custom pieces.
            </p>
            <p className="text-navy/80">
              Today, we've grown into a thriving online business, connecting with craft enthusiasts worldwide. Our team has expanded, but our commitment to quality and personal touch remains unchanged.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-serif font-semibold mb-8 text-center">Meet Our Team</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400"
              alt="Sarah, Founder" 
              className="w-40 h-40 object-cover rounded-full mx-auto mb-4"
            />
            <h3 className="text-xl font-serif font-medium text-terracotta">Sarah Johnson</h3>
            <p className="text-navy/70">Founder & Lead Designer</p>
          </div>
          <div className="text-center">
            <img 
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400"
              alt="Michael, Production Manager" 
              className="w-40 h-40 object-cover rounded-full mx-auto mb-4"
            />
            <h3 className="text-xl font-serif font-medium text-terracotta">Michael Chen</h3>
            <p className="text-navy/70">Production Manager</p>
          </div>
          <div className="text-center">
            <img 
              src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400"
              alt="Emma, Customer Relations" 
              className="w-40 h-40 object-cover rounded-full mx-auto mb-4"
            />
            <h3 className="text-xl font-serif font-medium text-terracotta">Emma Rodriguez</h3>
            <p className="text-navy/70">Customer Relations</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutUs;
