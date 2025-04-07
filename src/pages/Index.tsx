
import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeaturedProducts from "@/components/FeaturedProducts";
import ArtisanStory from "@/components/ArtisanStory";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main>
        <Hero />
        <FeaturedProducts />
        <ArtisanStory />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
