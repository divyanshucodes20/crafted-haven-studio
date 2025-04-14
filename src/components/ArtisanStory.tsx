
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
            <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-6">The Artisan Behind the Craft</h2>
            
            <div className="space-y-5 text-navy/80">
              <p>
                Hello! I'm Emily, the artisan and creator behind every piece you see at Crafted Haven. 
                For over a decade, I've dedicated myself to preserving traditional craft techniques while 
                infusing them with contemporary designs.
              </p>
              
              <p>
                My journey began in my grandmother's workshop, where I learned that creating with your hands 
                is not just about making beautiful objects—it's about telling stories and preserving heritage.
              </p>
              
              <p>
                Each item is thoughtfully designed and meticulously crafted in my studio using sustainable 
                materials and ethical practices. I believe that handmade items carry energy and intention that 
                factory-made products simply cannot replicate.
              </p>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { 
                  icon: <Heart className="text-terracotta" />,
                  title: "Made with Love",
                  text: "Each piece crafted with care and attention to detail"
                },
                { 
                  icon: <Package className="text-terracotta" />,
                  title: "Sustainable",
                  text: "Eco-friendly materials and packaging for all products"
                },
                { 
                  icon: <Award className="text-terracotta" />,
                  title: "Award Winning",
                  text: "Recognized excellence in artisan craftsmanship"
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
  <Button className="bg-terracotta hover:bg-terracotta/90 text-white btn-hover">
    Read My Full Story
  </Button>
</div>

          </div>
          
          <div className="lg:w-1/2 order-1 lg:order-2 relative">
            <div className="relative max-w-md mx-auto">
              <div className="absolute inset-0 -rotate-3 bg-terracotta/10 rounded-lg"></div>
              <div className="absolute inset-0 rotate-3 bg-coral/10 rounded-lg"></div>
              <img 
                src="https://images.unsplash.com/photo-1556760544-74068565f05c?auto=format&fit=crop&q=80&w=1000"
                alt="Artisan at work" 
                className="relative z-10 w-full h-auto rounded-lg shadow-lg border-4 border-white"
              />
            </div>
            
            <div className="absolute -bottom-4 -right-4 md:bottom-8 md:right-8 bg-white p-4 rounded-lg shadow-lg max-w-xs">
              <p className="text-sm italic text-navy/70">
                "I believe that surrounding yourself with handmade objects brings a special kind of joy and connection to your space."
              </p>
              <p className="text-right mt-2 font-serif font-medium text-terracotta">— Emily</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ArtisanStory;
