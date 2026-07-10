import React from "react";
import { useNavigate } from "react-router-dom";
import { useCategoriesQuery } from "@/redux/api/productAPI";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader } from "lucide-react";

// Curated botanical / clothing imagery per category (case-insensitive match on keywords).
const CATEGORY_IMAGES: { match: string[]; url: string }[] = [
  {
    match: ["kurti", "kurta", "suit"],
    url: "https://images.unsplash.com/photo-1763559046515-1b98e82bc6d4?w=800&auto=format&fit=crop&q=70",
  },
  {
      match: ["shirt"],
    url: "https://res.cloudinary.com/dmwfyn2op/image/upload/v1783660256/Gemini_Generated_Image_73osot73osot73os_abqcmd.png",
  },
  {
    match: ["co-ord", "coord", "set"],
    url: "https://images.unsplash.com/photo-1618375531912-867984bdfd87?w=800&auto=format&fit=crop&q=70",
  },
  {
    match: ["dress", "gown"],
    url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=70",
  },
  {
    match: ["top", "blouse"],
    url: "https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?w=800&auto=format&fit=crop&q=70",
  },
  {
    match: ["saree", "sari"],
    url: "https://images.unsplash.com/photo-1610189019610-90fdb3b1a4e6?w=800&auto=format&fit=crop&q=70",
  },
  {
    match: ["pant", "trouser", "bottom"],
    url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&auto=format&fit=crop&q=70",
  },
  {
    match: ["dupatta", "scarf", "stole"],
    url: "https://images.unsplash.com/photo-1596756453091-3532c1b98b1a?w=800&auto=format&fit=crop&q=70",
  },
];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&auto=format&fit=crop&q=70";

const imageFor = (cat: string) => {
  const key = cat.toLowerCase();
  const match = CATEGORY_IMAGES.find((c) =>
    c.match.some((m) => key.includes(m))
  );
  return match?.url || FALLBACK_IMAGE;
};

const CategoryShowcase: React.FC = () => {
  const navigate = useNavigate();
  const { data, isLoading } = useCategoriesQuery("");
  const categories = data?.categories || [];

  const goTo = (cat?: string) => {
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    params.set("page", "1");
    navigate(`/products?${params.toString()}`);
  };

  return (
    <section id="collections" className="section bg-cream relative py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-12">
          <p className="text-xs md:text-sm uppercase tracking-[0.3em] text-terracotta/80 mb-3">
            Shop by category
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold mb-3">
            Bloom into your next favourite piece
          </h2>
          <p className="text-navy/70 max-w-2xl mx-auto text-sm md:text-base">
            Every silhouette, hand-picked and cut in soft, breathable fabrics.
            Choose a collection to explore what's currently in season.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader className="animate-spin text-terracotta" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center text-navy/70 py-12">
            No collections available yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => goTo(cat)}
                className="group relative overflow-hidden rounded-xl aspect-[3/4] border border-sage/20 bg-paper text-left focus:outline-none focus:ring-2 focus:ring-terracotta/50"
              >
                <img
                  src={imageFor(cat)}
                  alt={cat}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <h3 className="font-serif text-white text-lg sm:text-xl capitalize leading-tight">
                    {cat}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-white/85 text-xs sm:text-sm mt-1 group-hover:gap-2 transition-all">
                    Explore <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="text-center mt-10 md:mt-12">
          <Button
            onClick={() => goTo()}
            className="px-8 py-6 font-medium bg-white border border-terracotta text-terracotta hover:bg-terracotta/5"
          >
            View the full collection
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CategoryShowcase;
