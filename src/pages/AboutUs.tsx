
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Star, Heart, Award, Sparkles } from "lucide-react";

const AboutUs = () => {
  // Animation effect for elements with staggered reveal
  useEffect(() => {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('animate-slide-up');
            entry.target.classList.remove('opacity-0');
          }, index * 100); // Stagger effect
        }
      });
    }, { threshold: 0.1 });
    
    animatedElements.forEach(el => observer.observe(el));
    
    return () => observer.disconnect();
  }, []);

  return (
    <main className="bg-cream/20">
      {/* Hero section with animated text */}
      <section className="relative overflow-hidden py-20 bg-gradient-to-b from-cream to-white">
        <div className="absolute inset-0 bg-texture opacity-20"></div>
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center animate-on-scroll opacity-0">
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-terracotta mb-6 text-gradient">
              Crafting Stories, Creating Art
            </h1>
            <p className="text-lg md:text-xl mb-8 text-navy/80">
              At WhySo_Crafty, we believe that every handcrafted piece tells a unique story. 
              Founded with passion and driven by creativity, we're dedicated to bringing 
              artisanal craftsmanship into your everyday life.
            </p>
            <Link to="/products">
              <Button className="bg-terracotta hover:bg-terracotta/90 text-white btn-hover">
                Explore Our Collection
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute -bottom-10 left-0 w-full h-20 bg-white transform -skew-y-3"></div>
      </section>

      {/* Our Story */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="lg:w-1/2 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-terracotta mb-6">Our Journey</h2>
            <p className="text-lg mb-6 text-navy/80">
              WhySo_Crafty began as a small workshop in 2018, born from Astha Patel's lifelong passion 
              for creating beautiful, handcrafted items. What started as a personal creative outlet 
              quickly blossomed into something more meaningful as friends and family began 
              requesting custom pieces.
            </p>
            <p className="text-lg mb-6 text-navy/80">
              Today, we've evolved into a thriving artisanal studio that connects traditional 
              craftsmanship with contemporary aesthetics. Each item in our collection is thoughtfully 
              designed and meticulously crafted to bring warmth, character, and artistic expression 
              to your space.
            </p>
            <p className="text-lg mb-8 text-navy/80">
              Our commitment to quality materials, sustainable practices, and exceptional 
              craftsmanship ensures that every piece not only looks beautiful but stands the 
              test of time as a treasured possession.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              {[
                { icon: <Star className="text-terracotta" />, title: "300+ Unique Designs", text: "Created with care and attention" },
                { icon: <Heart className="text-terracotta" />, title: "10,000+ Happy Customers", text: "Across the globe" },
                { icon: <Award className="text-terracotta" />, title: "Award-Winning", text: "Recognized excellence in craftsmanship" }
              ].map((item, index) => (
                <div key={index} className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3 w-full md:w-auto md:flex-grow animate-on-scroll opacity-0">
                  <div className="h-10 w-10 rounded-full bg-cream/50 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <div>
                    <p className="font-medium text-navy">{item.title}</p>
                    <p className="text-sm text-navy/60">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:w-1/2 animate-on-scroll opacity-0">
            <div className="relative mx-auto">
              <div className="absolute inset-0 -rotate-3 bg-terracotta/10 rounded-lg"></div>
              <div className="absolute inset-0 rotate-3 bg-coral/10 rounded-lg"></div>
              <img 
                src="https://images.unsplash.com/photo-1602409339188-95d178a611a3?auto=format&fit=crop&q=80&w=1000"
                alt="Artisan workshop" 
                className="relative z-10 rounded-lg shadow-lg border-4 border-white w-full object-cover h-[500px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Values with animated elements */}
      <section className="py-16 bg-cream/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-terracotta mb-4">Our Values</h2>
            <p className="text-lg text-navy/80 max-w-2xl mx-auto">
              These core principles guide everything we do, from design to delivery, 
              ensuring that each interaction with WhySo_Crafty is as meaningful as our products.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Sparkles className="text-terracotta" size={32} />,
                title: "Authentic Craftsmanship",
                description: "We honor traditional techniques while embracing innovation, creating pieces with soul and character that can't be mass-produced."
              },
              {
                icon: <Heart className="text-terracotta" size={32} />,
                title: "Sustainable Practices",
                description: "From eco-friendly materials to mindful production, we're committed to minimizing our environmental footprint without compromising on quality."
              },
              {
                icon: <Star className="text-terracotta" size={32} />,
                title: "Community Connection",
                description: "We believe in creating more than just products. We're building a community that celebrates creativity, craftsmanship, and conscious consumption."
              }
            ].map((value, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md card-hover animate-on-scroll opacity-0">
                <div className="w-16 h-16 mx-auto bg-cream rounded-full flex items-center justify-center mb-5">
                  {value.icon}
                </div>
                <h3 className="text-xl font-serif font-semibold mb-3 text-terracotta text-center">{value.title}</h3>
                <p className="text-navy/70 text-center">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Team */}
      <section className="py-16 container mx-auto px-4">
        <div className="text-center mb-12 animate-on-scroll opacity-0">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-terracotta mb-4">Meet Our Team</h2>
          <p className="text-lg text-navy/80 max-w-2xl mx-auto">
            The passionate individuals behind WhySo_Crafty who bring creativity, expertise, and dedication to everything we create.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <div className="text-center animate-on-scroll opacity-0">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 -rotate-6 bg-terracotta/10 rounded-full"></div>
              <img 
                src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=500"
                alt="Astha Patel, Founder" 
                className="w-48 h-48 object-cover rounded-full mx-auto relative border-4 border-white shadow-lg"
              />
            </div>
            <h3 className="text-2xl font-serif font-medium text-terracotta">Astha Patel</h3>
            <p className="text-navy/70 mb-4">Founder & Creative Director</p>
            <p className="text-navy/80 max-w-sm mx-auto">
              With over a decade of experience in traditional crafts and modern design, Astha brings 
              her artistic vision and commitment to authentic craftsmanship to every WhySo_Crafty creation.
            </p>
          </div>
          {/* <div className="text-center animate-on-scroll opacity-0">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 rotate-6 bg-coral/10 rounded-full"></div>
              <img 
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=500"
                alt="Divyanshu Patel, Tech Lead" 
                className="w-48 h-48 object-cover rounded-full mx-auto relative border-4 border-white shadow-lg"
              />
            </div>
            <h3 className="text-2xl font-serif font-medium text-terracotta">Divyanshu Patel</h3>
            <p className="text-navy/70 mb-4">Tech Lead & Operations</p>
            <p className="text-navy/80 max-w-sm mx-auto">
              Divyanshu combines technical expertise with a deep appreciation for artisanal craftsmanship, 
              ensuring our digital presence reflects the same quality and attention to detail as our products.
            </p>
          </div> */}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-b from-white to-cream/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto animate-on-scroll opacity-0">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-terracotta mb-6">Join Our Crafting Journey</h2>
            <p className="text-lg text-navy/80 mb-8">
              Explore our collection of handcrafted treasures and become part of a community 
              that values artistry, sustainability, and the beauty of handmade creations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/products">
                <Button className="bg-terracotta hover:bg-terracotta/90 text-white btn-hover">
                  Shop Our Collection
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="border-terracotta text-terracotta hover:bg-terracotta/10 btn-hover">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutUs;
