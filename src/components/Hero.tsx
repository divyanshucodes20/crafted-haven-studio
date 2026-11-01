
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useGetHeadlineQuery } from "@/redux/api/marketingAPI";

const Hero = () => {
  const { data: headlineData, isLoading: isHeadlineLoading } = useGetHeadlineQuery();
  const headline = headlineData?.headline;
  useEffect(() => {
    // Add animation classes after component mounts
    const animateElements = () => {
      const elements = document.querySelectorAll('.hero-animate');
      
      elements.forEach((el, index) => {
        setTimeout(() => {
          el.classList.add('visible');
        }, 300 * index);
      });
    };
    
    // Trigger animations
    animateElements();
    
    // Add floating animation to image
    const heroImage = document.querySelector('.hero-image');
    if (heroImage) {
      heroImage.classList.add('float-animation');
    }
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream to-sage/10 pt-16 pb-24">
      <div className="absolute inset-0 bg-texture opacity-30"></div>
      <div className="container mx-auto px-6 relative z-10">
        {!isHeadlineLoading && headline?.text && (
          <div
            className="mb-8 rounded-full bg-white/70 px-4 py-2 text-center text-sm font-medium shadow-sm"
            style={{ color: headline.color }}
          >
            {headline.text}
          </div>
        )}
        <div className="flex flex-col md:flex-row items-center gap-12 md:gap-8">
          <div className="md:w-1/2 space-y-6">
            <h1 className="text-4xl md:text-6xl font-serif font-medium leading-tight hero-animate fade-in-left">
              <span className="text-gradient italic">We Flora</span> — Clothing that grows with you
            </h1>
            <p className="text-lg md:text-xl text-navy/80 max-w-lg hero-animate fade-in-left">
              Kurtis, co-ords, shirts and dresses — each piece added to the collection as it blooms. Slow, considered clothing rooted in botanical calm.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4 md:justify-center items-center lg:justify-start hero-animate fade-in-up">
              <a href="/products">
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white text-lg px-8 py-6 btn-hover shadow-md rounded-full uppercase tracking-wider text-sm">
                Shop Collection
              </Button>
              </a>
              <a href="/about">
              <Button variant="outline" className="border-terracotta text-terracotta hover:bg-terracotta hover:text-white text-lg px-8 py-6 btn-hover rounded-full uppercase tracking-wider text-sm">
                Our Story <ArrowRight size={16} className="ml-2" />
              </Button>
              </a>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center md:justify-end hero-animate scale-in">
            <div className="relative w-full max-w-lg aspect-square">
              <div className="absolute -top-4 -left-4 w-full h-full bg-gradient-to-br from-coral to-terracotta rounded-full opacity-20"></div>
              <div className="absolute inset-0 rounded-full overflow-hidden border-4 border-paper shadow-xl hero-image">
                <img 
                  src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1000"
                  alt="Woman in a hand-block printed cotton suit set from We Flora" 
                  className="w-full h-full object-cover"
                />

              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { number: "200+", text: "Pieces" },
            { number: "5+", text: "Categories" },
            { number: "50+", text: "Happy Customers" },
            { number: "4", text: "Seasonal Drops" }
          ].map((stat, index) => (
            <div 
              key={index} 
              className="p-4 rounded-lg bg-white/50 backdrop-blur-sm shadow-sm border border-sage/20 card-hover hero-animate fade-in-up"
              style={{ animationDelay: `${0.2 + index * 0.1}s` }}
            >
              <h3 className="text-2xl md:text-3xl font-serif font-bold text-terracotta">{stat.number}</h3>
              <p className="text-navy/70">{stat.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
