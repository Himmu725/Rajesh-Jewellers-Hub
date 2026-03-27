import { Link } from "wouter";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { useListProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { motion } from "framer-motion";

export default function Home() {
  const { data: products, isLoading } = useListProducts();

  const featuredProducts = products?.slice(0, 4) || [];

  const categories = [
    { name: "Rings", image: `${import.meta.env.BASE_URL}images/category-rings.png` },
    { name: "Necklaces", image: `${import.meta.env.BASE_URL}images/category-necklaces.png` },
    { name: "Bracelets", image: `${import.meta.env.BASE_URL}images/category-bracelets.png` },
    { name: "Earrings", image: `${import.meta.env.BASE_URL}images/category-earrings.png` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Luxury Jewellery"
            className="w-full h-full object-cover scale-105 animate-[pulse_20s_ease-in-out_infinite_alternate]"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative z-10 text-center text-white px-4"
        >
          <h2 className="text-primary text-sm md:text-base uppercase tracking-[0.3em] mb-4">Rajesh and Sons Jewellers</h2>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl mb-6 font-medium tracking-tight">
            Timeless Elegance
          </h1>
          <p className="text-lg md:text-xl font-light tracking-wide mb-10 max-w-2xl mx-auto opacity-90">
            A trusted legacy of crafting exquisite moments into eternal memories. Discover our exclusive collections.
          </p>
          <LuxuryButton asChild size="lg">
            <Link href="/shop">Explore Collection</Link>
          </LuxuryButton>
        </motion.div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-background px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl mb-4">Shop by Category</h2>
          <div className="h-0.5 w-16 bg-primary mx-auto"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {categories.map((cat, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              key={cat.name}
            >
              <Link href={`/shop?category=${cat.name}`} className="group block relative overflow-hidden bg-muted aspect-square">
                <img 
                  src={cat.image} 
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100 mix-blend-multiply"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                <div className="absolute bottom-6 left-0 right-0 text-center">
                  <h3 className="font-display text-2xl text-white tracking-widest">{cat.name}</h3>
                  <span className="text-primary text-sm tracking-widest uppercase opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 inline-block mt-2">
                    View All
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-muted/30 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-display text-4xl mb-4">Featured Pieces</h2>
              <div className="h-0.5 w-16 bg-primary"></div>
            </div>
            <Link href="/shop" className="hidden sm:block text-sm uppercase tracking-widest hover:text-primary transition-colors border-b border-transparent hover:border-primary pb-1">
              View Entire Collection
            </Link>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
