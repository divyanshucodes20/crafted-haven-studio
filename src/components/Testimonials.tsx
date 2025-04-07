
import React from "react";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    location: "Portland, OR",
    rating: 5,
    text: "The ceramic vase I purchased is absolutely stunning! The colors are even more vibrant in person, and it's clear that every detail was carefully considered. It's now the centerpiece of my living room.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: 2,
    name: "Michael Chen",
    location: "Chicago, IL",
    rating: 5,
    text: "I ordered a custom wall hanging for my new apartment, and the result exceeded my expectations. The craftsmanship is impeccable, and the communication throughout the process was excellent.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: 3,
    name: "Emma Rodriguez",
    location: "Austin, TX",
    rating: 5,
    text: "The handwoven blanket I purchased is not only beautiful but incredibly soft and well-made. It's obvious that a lot of care goes into each piece. I'll definitely be a returning customer!",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"
  },
  {
    id: 4,
    name: "James Wilson",
    location: "Seattle, WA",
    rating: 4,
    text: "I purchased several items as gifts, and everyone loved them. The packaging was beautiful and environmentally friendly, which I really appreciated. The only reason for 4 stars is that shipping took a bit longer than expected.",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"
  }
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="section bg-coral/5 relative">
      <div className="absolute inset-0 bg-texture opacity-30"></div>
      <div className="container mx-auto px-6 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-4">Customer Love</h2>
          <p className="text-navy/70 max-w-2xl mx-auto">
            Discover what our customers have to say about their handcrafted treasures.
            Each review reflects our commitment to quality and artistry.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="border-sage/20 card-hover bg-white">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-terracotta/20">
                      <img 
                        src={testimonial.image}
                        alt={testimonial.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif font-medium text-lg">{testimonial.name}</h3>
                      <p className="text-sm text-navy/60">{testimonial.location}</p>
                    </div>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={16} 
                        fill={i < testimonial.rating ? "#E07A5F" : "none"} 
                        className="text-terracotta"
                      />
                    ))}
                  </div>
                </div>
                <p className="text-navy/80 italic">{testimonial.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 bg-gradient-to-r from-terracotta to-coral p-8 md:p-12 rounded-lg text-center text-white">
          <h3 className="text-2xl md:text-3xl font-serif mb-4">Share Your Experience</h3>
          <p className="mb-6 text-white/80 max-w-2xl mx-auto">
            We love hearing from our customers! If you've enjoyed your handcrafted piece, 
            please consider leaving a review to help others discover our artisanal creations.
          </p>
          <button className="bg-white text-terracotta py-3 px-8 rounded-full font-medium hover:bg-cream transition-colors btn-hover">
            Write a Review
          </button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
