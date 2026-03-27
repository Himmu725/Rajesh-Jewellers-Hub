import { useState } from "react";
import { useLocation } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/Input";
import { Search, SlidersHorizontal } from "lucide-react";

const CATEGORIES = ["All", "Rings", "Necklaces", "Bracelets", "Earrings", "Gold", "Silver"];

export default function Shop() {
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  const initialCategory = searchParams.get("category") || "All";
  
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");

  const { data: products, isLoading } = useListProducts({
    category: category === "All" ? undefined : category,
    search: search || undefined
  });

  return (
    <div className="bg-background min-h-screen pt-10 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-display text-5xl mb-4">The Collection</h1>
          <p className="text-muted-foreground font-light max-w-2xl mx-auto">
            Discover our masterfully crafted pieces, where tradition meets contemporary elegance.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Sidebar Filters */}
          <div className="w-full lg:w-64 flex-shrink-0 space-y-8">
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input 
                  placeholder="Search pieces..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 rounded-none border-b-2 border-t-0 border-l-0 border-r-0 border-border focus-visible:border-primary focus-visible:ring-0 bg-transparent px-0"
                />
              </div>
            </div>

            <div>
              <h3 className="font-display text-xl mb-4 flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-primary"/> 
                Categories
              </h3>
              <ul className="space-y-3">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => setCategory(cat)}
                      className={`text-sm uppercase tracking-widest transition-colors hover:text-primary ${
                        category === cat ? "text-primary font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
            ) : products?.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border p-8">
                <h3 className="font-display text-2xl mb-2">No pieces found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12">
                {products?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
