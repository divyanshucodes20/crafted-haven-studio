
import React, { useEffect, useRef } from "react";
import Hero from "@/components/Hero";
import FeaturedProducts from "@/components/FeaturedProducts";
import ArtisanStory from "@/components/ArtisanStory";
import Testimonials from "@/components/Testimonials";

const Home = () => {
  // Refs for intersection observer
  const heroRef = useRef<HTMLDivElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const testimonialRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize intersection observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Add animation class when element is in view
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-appear");
            observer.unobserve(entry.target); // Stop observing once animated
          }
        });
      },
      { threshold: 0.2 } // Trigger when 20% visible
    );

    // Observe all section refs
    const elements = [heroRef.current, featuredRef.current, storyRef.current, testimonialRef.current];
    elements.forEach((el) => el && observer.observe(el));

    // Add smooth scroll behavior
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const parallaxElements = document.querySelectorAll('.parallax-element');
      
      parallaxElements.forEach((element: any) => {
        const speed = element.dataset.speed || 0.2;
        element.style.transform = `translateY(${scrollPosition * speed}px)`;
      });
    };

    window.addEventListener('scroll', handleScroll);
    
    // Cleanup
    return () => {
      elements.forEach((el) => el && observer.unobserve(el));
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <main className="bg-cream min-h-screen overflow-x-hidden">
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes floatAnimation {
          0% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
          100% {
            transform: translateY(0px);
          }
        }
        
        .animate-appear {
          animation-duration: 0.8s;
          animation-fill-mode: both;
          animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .animate-appear:nth-child(1) {
          animation-name: fadeInUp;
          animation-delay: 0.1s;
        }
        
        .animate-appear:nth-child(2) {
          animation-name: fadeInUp;
          animation-delay: 0.3s;
        }
        
        .animate-appear:nth-child(3) {
          animation-name: fadeInUp;
          animation-delay: 0.5s;
        }
        
        .animate-appear:nth-child(4) {
          animation-name: fadeInUp;
          animation-delay: 0.7s;
        }
        
        .float-animation {
          animation: floatAnimation 4s ease-in-out infinite;
        }
        
        .fade-in-up {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .fade-in-up.visible {
          opacity: 1;
          transform: translateY(0);
        }
        
        .fade-in-left {
          opacity: 0;
          transform: translateX(-20px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .fade-in-left.visible {
          opacity: 1;
          transform: translateX(0);
        }
        
        .fade-in-right {
          opacity: 0;
          transform: translateX(20px);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .fade-in-right.visible {
          opacity: 1;
          transform: translateX(0);
        }
        
        .scale-in {
          opacity: 0;
          transform: scale(0.95);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        
        .scale-in.visible {
          opacity: 1;
          transform: scale(1);
        }
      `}</style>
      
      <div ref={heroRef} className="animate-section">
        <Hero />
      </div>
      
      <div ref={featuredRef} className="animate-section">
        <FeaturedProducts />
      </div>
      
      <div ref={storyRef} className="animate-section">
        <ArtisanStory />
      </div>
      
      <div ref={testimonialRef} className="animate-section">
        <Testimonials />
      </div>
      
      {/* Decorative animated elements */}
      <div className="fixed -z-10 top-1/4 left-10 w-32 h-32 rounded-full bg-sage/10 blur-3xl parallax-element" data-speed="0.3"></div>
      <div className="fixed -z-10 bottom-1/3 right-10 w-40 h-40 rounded-full bg-coral/10 blur-3xl parallax-element" data-speed="0.2"></div>
      <div className="fixed -z-10 top-2/3 left-1/4 w-24 h-24 rounded-full bg-terracotta/10 blur-3xl parallax-element" data-speed="0.15"></div>
    </main>
  );
};

export default Home;
