
import React from "react";
import { Button } from "@/components/ui/button";
import { Award, Heart, Package } from "lucide-react";

const ArtisanStory = () => {
  return (
    <section id="about" className="section bg-gradient-to-b from-sage/10 to-cream relative overflow-hidden">
      <div className="absolute inset-0 bg-texture opacity-20"></div>
      <div className="container mx-auto px-6 relative">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="lg:w-1/2 order-2 lg:order-1">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-6">The Story Behind We Flora</h2>
            
            <div className="space-y-5 text-navy/80">
              <p>
                Hello — I'm Sakshi, the founder and designer behind We Flora. What began as sketches of vines and 
                pressed flowers has grown into a small, slow clothing label rooted in botanical calm.
              </p>
              
              <p>
                Every kurti, co-ord and dress is cut and stitched in small batches by a tiny team of tailors we know 
                by name. We choose breathable, natural fabrics — cotton, linen, mulmul — and prints inspired by the 
                garden outside our studio window.
              </p>
              
              <p>
                We Flora isn't a factory. It's a wardrobe that grows with the seasons — a few new pieces at a time, 
                made to be worn softly, layered, and loved for years.
              </p>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
              { 
                  icon: <Heart className="text-terracotta" />,
                  title: "Small Batch",
                  text: "Tailored in tiny runs — never mass produced"
                },
                { 
                  icon: <Package className="text-terracotta" />,
                  title: "Natural Fabrics",
                  text: "Cotton, linen and mulmul — breathable and gentle"
                },
                { 
                  icon: <Award className="text-terracotta" />,
                  title: "Made to Last",
                  text: "Considered cuts and finishes for seasons ahead"
                }
              ].map((item, index) => (
                <div key={index} className="text-center p-4">
                  <div className="w-12 h-12 mx-auto bg-cream rounded-full flex items-center justify-center mb-3 shadow-sm">
                    {item.icon}
                  </div>
                  <h3 className="font-serif font-medium">{item.title}</h3>
                  <p className="text-sm text-navy/60">{item.text}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center lg:justify-start">
  <Button className="bg-terracotta hover:bg-terracotta/90 text-white btn-hover rounded-full uppercase tracking-wider text-sm px-6">
    Read Our Full Story
  </Button>
</div>

          </div>
          
          <div className="lg:w-1/2 order-1 lg:order-2 relative">
            <div className="relative max-w-md mx-auto">
              <div className="absolute inset-0 -rotate-3 bg-terracotta/10 rounded-lg"></div>
              <div className="absolute inset-0 rotate-3 bg-coral/10 rounded-lg"></div>
              <img 
                src="https://images.unsplash.com/photo-1618375569909-3c8616cf7733?auto=format&fit=crop&q=80&w=1000"
                alt="We Flora — woman in a soft hand-block printed kurti" 
                className="relative z-10 w-full h-auto rounded-lg shadow-lg border-4 border-paper"
              />

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ArtisanStory;
