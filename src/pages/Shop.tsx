import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  useCategoriesQuery,
  useSearchProductsQuery,
} from "@/redux/api/productAPI";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { toast } from "sonner";
import { Product } from "@/types/types";

/** Build a compact page list with ellipses, sized per device. */
const buildPageList = (
  current: number,
  total: number,
  siblings: number = 1
): (number | "…")[] => {
  const pages: (number | "…")[] = [];
  const first = 1;
  const last = total;
  const start = Math.max(current - siblings, first + 1);
  const end = Math.min(current + siblings, last - 1);
  pages.push(first);
  if (start > first + 1) pages.push("…");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < last - 1) pages.push("…");
  if (last > first) pages.push(last);
  return pages;
};

const Shop = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read filters from URL
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const price = Number(searchParams.get("price") || 10000);
  const sort = searchParams.get("sort") || "none";
  const page = Number(searchParams.get("page") || 1);

  // Local search input (debounced -> URL)
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput === search) return;
      updateParams({ search: searchInput || null, page: "1" });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === "" || v === undefined) next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next, { replace: false });
  };

  const setCategory = (c: string) =>
    updateParams({ category: c || null, page: "1" });
  const setPrice = (p: number) =>
    updateParams({ price: String(p), page: "1" });
  const setSort = (s: string) =>
    updateParams({ sort: s === "none" ? null : s, page: "1" });
  const setPage = (p: number) => updateParams({ page: String(p) });

  const resetFilters = () =>
    setSearchParams(new URLSearchParams(), { replace: false });

  const { data: categoryData } = useCategoriesQuery("");
  const { data, isLoading } = useSearchProductsQuery({
    search,
    page,
    category: category && category !== "all" ? category : "",
    price,
    sort: sort !== "none" ? sort : "",
  });

  const products = data?.products || [];
  const totalPages = data?.totalPage || 1;

  const addToCartHandler = (product: Product) => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        photo: product.photos[0]?.url || "/placeholder.jpg",
        isCustomized: product.isCustomized,
      })
    );
    dispatch(calculatePrice());
    toast.success(`${product.name} added to cart!`);
  };

  const [siblings, setSiblings] = useState(1);
  useEffect(() => {
    const onResize = () => setSiblings(window.innerWidth < 640 ? 0 : 1);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const pageList = useMemo(
    () => buildPageList(page, totalPages, siblings),
    [page, totalPages, siblings]
  );

  const Filters = (
    <div className="space-y-8">
      <div>
        <h3 className="font-serif font-medium text-lg mb-3">Categories</h3>
        <div className="space-y-2">
          <Button
            variant={category === "" ? "default" : "outline"}
            className={`w-full justify-start ${
              category === "" ? "bg-terracotta hover:bg-terracotta/90" : ""
            }`}
            onClick={() => setCategory("")}
          >
            All Categories
          </Button>
          {categoryData?.categories.map((cat) => (
            <Button
              key={cat}
              variant={category === cat ? "default" : "outline"}
              className={`w-full justify-start capitalize ${
                category === cat ? "bg-terracotta hover:bg-terracotta/90" : ""
              }`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-serif font-medium text-lg">Price</h3>
          <span className="text-sm text-navy/70">Up to ₹{price}</span>
        </div>
        <Slider
          max={5000}
          step={50}
          value={[price]}
          onValueChange={(value) => setPrice(value[0])}
          className="py-4"
        />
      </div>

      <div>
        <h3 className="font-serif font-medium text-lg mb-3">Sort By</h3>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger>
            <SelectValue placeholder="Select sort option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Default</SelectItem>
            <SelectItem value="price">Price (Low to High)</SelectItem>
            <SelectItem value="-price">Price (High to Low)</SelectItem>
            <SelectItem value="-ratings">Top Rated</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="text-center mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-serif font-semibold mb-3">
          Shop the Collection
        </h1>
        <p className="text-navy/70 max-w-2xl mx-auto text-sm md:text-base">
          Browse Flora's kurtis, co-ords, shirts and dresses — added to the collection as each piece blooms.
        </p>
      </div>

      {/* Top bar: search + mobile filters trigger */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Input
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pr-10"
          />
          <Search
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40"
          />
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden shrink-0"
              aria-label="Open filters"
            >
              <SlidersHorizontal size={18} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[85vw] sm:w-96 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6">{Filters}</div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
        <div className="hidden lg:block">{Filters}</div>

        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-terracotta border-r-transparent"></div>
              <p className="mt-2 text-navy/70">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="font-serif text-xl mb-2">No products found</h3>
              <p className="text-navy/70 mb-4">
                Try changing your search criteria or browse all products.
              </p>
              <Button
                onClick={resetFilters}
                className="bg-terracotta hover:bg-terracotta/90"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {products.map((product) => (
                  <Card
                    key={product._id}
                    className="border-sage/20 overflow-hidden card-hover"
                  >
                    <div className="relative aspect-[3/4] sm:h-64 sm:aspect-auto overflow-hidden">
                      <img
                        src={product.photos[0]?.url || "/placeholder.jpg"}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                      {/* <button className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors">
                        <Heart size={16} className="text-navy hover:text-coral transition-colors" />
                      </button> */}
                    </div>
                    <CardContent className="p-3 sm:p-5">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <h3 className="font-serif font-medium text-sm sm:text-lg mb-1 truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-navy/60 truncate capitalize">
                            {product.categories.join(", ")}
                          </p>
                        </div>
                        <span className="font-serif font-semibold text-terracotta text-sm sm:text-base whitespace-nowrap">
                          ₹{product.price}
                        </span>
                      </div>
                      <Button
                        className="w-full mt-3 gap-2 bg-sage hover:bg-sage/90 text-white text-xs sm:text-sm h-9"
                        onClick={() => addToCartHandler(product)}
                      >
                        <ShoppingBag size={14} />
                        Add to Cart
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full mt-2 border-terracotta text-terracotta hover:bg-terracotta/5 text-xs sm:text-sm h-9"
                        onClick={() => navigate(`/products/${product._id}`)}
                      >
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center mt-10 gap-1 flex-wrap">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPage(Math.max(page - 1, 1))}
                    disabled={page === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </Button>
                  {pageList.map((p, i) =>
                    p === "…" ? (
                      <span
                        key={`e-${i}`}
                        className="px-2 text-navy/50 select-none"
                      >
                        …
                      </span>
                    ) : (
                      <Button
                        key={p}
                        variant={p === page ? "default" : "outline"}
                        size="icon"
                        className={
                          p === page ? "bg-terracotta hover:bg-terracotta/90" : ""
                        }
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </Button>
                    )
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPage(Math.min(page + 1, totalPages))}
                    disabled={page === totalPages}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
