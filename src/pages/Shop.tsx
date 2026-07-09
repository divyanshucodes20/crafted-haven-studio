
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { Heart, Search, ShoppingBag } from "lucide-react";
import { addToCart, calculatePrice } from "@/redux/reducer/cartReducer";
import { toast } from "sonner";
import { Product } from "@/types/types";

const Shop = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [price, setPrice] = useState<number>(3500);
  const [sort, setSort] = useState<string>("none");
  const [page, setPage] = useState(1);

  const { data: categoryData } = useCategoriesQuery("");
  const { data, isLoading } = useSearchProductsQuery({
    search,
    page,
    category: category !== "all" ? category : "",
    price,
    sort: sort !== "none" ? sort : "",
  });

  const products = data?.products || [];
  const totalPages = data?.totalPage || 1;

  const addToCartHandler = (product:Product) => {
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: 1,
        photo: product.photos[0]?.url || "/placeholder.jpg",
        // weight: product.weight,
        isCustomized:product.isCustomized,
      })
    );
    dispatch(calculatePrice());
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="container mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-serif font-semibold mb-4">Shop the Collection</h1>
        <p className="text-navy/70 max-w-2xl mx-auto">
          Browse Flora's kurtis, co-ords, shirts and dresses — added to the collection as each piece blooms.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters - Left Sidebar */}
        <div className="space-y-8">
          {/* Search */}
          <div>
            <h3 className="font-serif font-medium text-lg mb-3">Search</h3>
            <div className="relative">
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
              <Search
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40"
              />
            </div>
          </div>

          {/* Categories */}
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
                  className={`w-full justify-start ${
                    category === cat ? "bg-terracotta hover:bg-terracotta/90" : ""
                  }`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-serif font-medium text-lg">Price</h3>
              <span className="text-sm text-navy/70">Up to ₹{price}</span>
            </div>
            <Slider
              defaultValue={[500]}
              max={5000}
              step={50}
              value={[price]}
              onValueChange={(value) => setPrice(value[0])}
              className="py-4"
            />
          </div>

          {/* Sort By */}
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

        {/* Products Grid */}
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
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setPrice(3500);
                  setSort("none");
                }}
                className="bg-terracotta hover:bg-terracotta/90"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Card key={product._id} className="border-sage/20 overflow-hidden card-hover">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={product.photos[0]?.url || "/placeholder.jpg"}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                      <button className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors">
                        <Heart size={18} className="text-navy hover:text-coral transition-colors" />
                      </button>
                    </div>
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-serif font-medium text-lg mb-1">{product.name}</h3>
                          <p className="text-sm text-navy/60">{product.categories.join(", ")}</p>
                        </div>
                        <span className="font-serif font-semibold text-terracotta">₹{product.price}</span>
                      </div>
                      <Button
                        className="w-full mt-4 gap-2 bg-sage hover:bg-sage/90 text-white"
                        onClick={() => addToCartHandler(product)}
                      >
                        <ShoppingBag size={16} />
                        Add to Cart
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full mt-2 border-terracotta text-terracotta hover:bg-terracotta/5"
                        onClick={() => navigate(`/products/${product._id}`)}
                      >
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-12 space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <Button
                      key={pageNum}
                      variant={pageNum === page ? "default" : "outline"}
                      className={pageNum === page ? "bg-terracotta hover:bg-terracotta/90" : ""}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={page === totalPages}
                  >
                    Next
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
