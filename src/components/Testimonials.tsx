
import React, { useEffect } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useGetUploadedReviewsQuery } from "@/redux/api/userReviewAPI";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from "@/components/ui/carousel";

const Testimonials = () => {
  const navigate = useNavigate();
  const { data } = useGetUploadedReviewsQuery();
  
  const testimonials = data?.reviews?.length ? data.reviews : [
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
    },
    {
      _id:"5",
      userName: "Olivia Martinez",
      userEmail: "james@example.com",
      reviewDescription: "I purchased several items as gifts, and everyone loved them. The packaging was beautiful and environmentally friendly, which I really appreciated.",
      userPicture: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"
    }
  ];

  return (
    <section id="testimonials" className="py-8 bg-coral/5 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-2">Customer Love</h2>
          <p className="text-navy/70 max-w-2xl mx-auto">
            Discover what our customers have to say about their handcrafted treasures.
          </p>
        </div>
        
        {/* Updated Carousel with fixed sizing and proper scrolling */}
        <div className="px-1 md:px-4 max-w-full">
          <Carousel
            opts={{
              align: "start",
              loop: true,
              dragFree: true
            }}
            className="w-full"
          >
            <CarouselContent>
              {testimonials.map((testimonial) => (
                <CarouselItem key={testimonial._id} className="basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4 p-2">
                  <div className="bg-white rounded-lg shadow p-4 h-64 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-terracotta/20">
                          <img 
                            src={testimonial.userPicture || "/placeholder.jpg"} 
                            alt={testimonial.userName} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h3 className="font-medium text-sm">{testimonial.userName}</h3>
                      </div>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} fill="#E07A5F" className="text-terracotta" />
                        ))}
                      </div>
                    </div>
                    <p className="text-navy/80 text-sm italic flex-grow overflow-y-auto">
                      {testimonial.reviewDescription}
                    </p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            
            {/* Navigation arrows for both mobile and desktop */}
            <div className="flex justify-center mt-4 md:hidden">
              <div className="flex space-x-12">
                <CarouselPrevious className="position-unset h-8 w-8 rounded-full" />
                <CarouselNext className="position-unset h-8 w-8 rounded-full" />
              </div>
            </div>
            
            <div className="hidden md:block">
              <CarouselPrevious className="h-8 w-8 rounded-full" />
              <CarouselNext className="h-8 w-8 rounded-full" />
            </div>
          </Carousel>
        </div>
        
        <div className="mt-8 bg-gradient-to-r from-terracotta to-coral p-6 md:p-10 rounded-lg text-center text-white">
          <h3 className="text-xl md:text-2xl font-serif mb-3">Share Your Experience</h3>
          <p className="mb-5 text-white/90 max-w-2xl mx-auto text-sm">
            We love hearing from our customers! If you've enjoyed your handcrafted piece, 
            please consider leaving a review.
          </p>
          <Button 
            className="bg-white text-terracotta py-2 px-6 rounded-full font-medium hover:bg-cream transition-colors"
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
