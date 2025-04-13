
import React, { useEffect, useRef, useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useGetUploadedReviewsQuery } from "@/redux/api/userReviewAPI";

const Testimonials = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const slideRef = useRef<HTMLDivElement>(null);
  const { data } = useGetUploadedReviewsQuery("admin", { 
    // Using "admin" as a placeholder since we don't need user-specific reviews
    refetchOnMountOrArgChange: true 
  });
  
  const testimonials = data?.reviews || [
    {
      _id: "1",
      userName: "Sarah Johnson",
      userEmail: "sarah@example.com",
      reviewDescription: "The ceramic vase I purchased is absolutely stunning! The colors are even more vibrant in person, and it's clear that every detail was carefully considered. It's now the centerpiece of my living room.",
      userPicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
    },
    {
      _id: "2",
      userName: "Michael Chen",
      userEmail: "michael@example.com",
      reviewDescription: "I ordered a custom wall hanging for my new apartment, and the result exceeded my expectations. The craftsmanship is impeccable, and the communication throughout the process was excellent.",
      userPicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
    },
    {
      _id: "3",
      userName: "Emma Rodriguez",
      userEmail: "emma@example.com",
      reviewDescription: "The handwoven blanket I purchased is not only beautiful but incredibly soft and well-made. It's obvious that a lot of care goes into each piece. I'll definitely be a returning customer!",
      userPicture: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"
    },
    {
      _id: "4",
      userName: "James Wilson",
      userEmail: "james@example.com",
      reviewDescription: "I purchased several items as gifts, and everyone loved them. The packaging was beautiful and environmentally friendly, which I really appreciated.",
      userPicture: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"
    }
  ];

  // Auto-scroll effect
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 5000); // Change slide every 5 seconds
    
    return () => clearInterval(interval);
  }, [currentIndex, testimonials.length]);

  // Slide transition effect
  useEffect(() => {
    if (slideRef.current) {
      const mobileView = window.innerWidth < 768;
      const slideWidth = mobileView ? 100 : 50; // 100% for mobile, 50% for desktop (2 cards)
      slideRef.current.style.transform = `translateX(-${currentIndex * slideWidth}%)`;
    }
  }, [currentIndex]);
  
  const nextSlide = () => {
    const isMobile = window.innerWidth < 768;
    const visibleItems = isMobile ? 1 : 2;
    const maxIndex = Math.max(0, testimonials.length - visibleItems);
    setCurrentIndex((prevIndex) => 
      prevIndex >= maxIndex ? 0 : prevIndex + 1
    );
  };
  
  const prevSlide = () => {
    const isMobile = window.innerWidth < 768;
    const visibleItems = isMobile ? 1 : 2;
    const maxIndex = Math.max(0, testimonials.length - visibleItems);
    setCurrentIndex((prevIndex) => 
      prevIndex <= 0 ? maxIndex : prevIndex - 1
    );
  };

  return (
    <section id="testimonials" className="section bg-coral/5 relative py-16">
      <div className="absolute inset-0 bg-texture opacity-30"></div>
      <div className="container mx-auto px-6 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-4">Customer Love</h2>
          <p className="text-navy/70 max-w-2xl mx-auto">
            Discover what our customers have to say about their handcrafted treasures.
            Each review reflects our commitment to quality and artistry.
          </p>
        </div>
        
        <div className="relative">
          {/* Carousel Navigation */}
          <div className="absolute top-1/2 -left-4 md:-left-10 z-10 transform -translate-y-1/2">
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full bg-white shadow-md hover:bg-terracotta hover:text-white"
              onClick={prevSlide}
            >
              <ChevronLeft size={20} />
            </Button>
          </div>
          
          <div className="absolute top-1/2 -right-4 md:-right-10 z-10 transform -translate-y-1/2">
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full bg-white shadow-md hover:bg-terracotta hover:text-white"
              onClick={nextSlide}
            >
              <ChevronRight size={20} />
            </Button>
          </div>
          
          {/* Carousel Wrapper */}
          <div className="overflow-hidden">
            <div 
              ref={slideRef}
              className="flex transition-transform duration-500 ease-in-out"
              style={{ width: `${testimonials.length * 100}%` }}
            >
              {testimonials.map((testimonial) => (
                <div 
                  key={testimonial._id} 
                  className="w-full md:w-1/2 px-4"
                  style={{ flex: `0 0 ${window.innerWidth < 768 ? '100%' : '50%'}` }}
                >
                  <Card className="border-sage/20 card-hover bg-white h-full">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-terracotta/20">
                            <img 
                              src={testimonial.userPicture || "/placeholder.jpg"}
                              alt={testimonial.userName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <h3 className="font-serif font-medium text-lg">{testimonial.userName}</h3>
                          </div>
                        </div>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              size={16} 
                              fill="#E07A5F" 
                              className="text-terracotta"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-navy/80 italic">{testimonial.reviewDescription}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
          
          {/* Dot Indicators */}
          <div className="flex justify-center mt-6 gap-2">
            {Array.from({ length: testimonials.length - (window.innerWidth < 768 ? 0 : 1) }).map((_, i) => (
              <button 
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === currentIndex ? "w-6 bg-terracotta" : "w-2 bg-terracotta/30"
                }`}
                onClick={() => setCurrentIndex(i)}
              />
            ))}
          </div>
        </div>
        
        <div className="mt-12 bg-gradient-to-r from-terracotta to-coral p-8 md:p-12 rounded-lg text-center text-white">
          <h3 className="text-2xl md:text-3xl font-serif mb-4">Share Your Experience</h3>
          <p className="mb-6 text-white/80 max-w-2xl mx-auto">
            We love hearing from our customers! If you've enjoyed your handcrafted piece, 
            please consider leaving a review to help others discover our artisanal creations.
          </p>
          <Button 
            className="bg-white text-terracotta py-3 px-8 rounded-full font-medium hover:bg-cream transition-colors btn-hover"
            onClick={() => navigate("/write-review")}
          >
            Write a Review
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
