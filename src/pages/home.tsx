
import React from "react";
import Hero from "@/components/Hero";
import FeaturedProducts from "@/components/FeaturedProducts";
import ArtisanStory from "@/components/ArtisanStory";
import Testimonials from "@/components/Testimonials";

const Home = () => {
  return (
    <main className="bg-cream min-h-screen overflow-x-hidden">
      <Hero />
      <FeaturedProducts />
      <ArtisanStory />
      <Testimonials />
    </main>
  );
};

export default Home;
