import { useRoute } from "wouter";
import { useGetProduct, useAddToCart } from "@workspace/api-client-react";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const productId = parseInt(params?.id || "0");
  
  const { data: product, isLoading, error } = useGetProduct(productId);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Added to Cart",
          description: "Item successfully added to your cart.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      }
    }
  });

  const handleAddToCart = () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to add items to your cart.",
        variant: "destructive"
      });
      return;
    }
    addToCartMutation.mutate({ data: { productId, quantity: 1 } });
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  if (error || !product) return <div className="min-h-screen flex items-center justify-center font-display text-2xl text-destructive">Product not found</div>;

  const imageSrc = product.imageUrl || `https://picsum.photos/seed/${product.id}/800/800`;

  return (
    <div className="bg-background min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link href="/shop" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 text-sm uppercase tracking-widest">
          <ChevronLeft size={16} /> Back to Collection
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">
          {/* Image Gallery Side */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted overflow-hidden relative group">
              <img 
                src={imageSrc} 
                alt={product.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Details Side */}
          <div className="flex flex-col justify-center">
            <div className="mb-2">
              <span className="text-primary text-xs uppercase tracking-[0.2em] font-semibold">
                {product.category}
              </span>
            </div>
            <h1 className="font-display text-4xl lg:text-5xl mb-4 text-foreground">{product.name}</h1>
            <p className="text-2xl text-foreground font-light mb-8">{formatPrice(product.price)}</p>
            
            <div className="h-px w-full bg-border mb-8"></div>
            
            <div className="prose prose-sm text-muted-foreground font-light leading-relaxed mb-10">
              <p>{product.description}</p>
            </div>
            
            <div className="mb-8">
              <span className="text-sm font-medium">Availability: </span>
              <span className={product.stock > 0 ? "text-green-600" : "text-destructive"}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <LuxuryButton 
              size="lg" 
              className="w-full"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending || product.stock <= 0}
            >
              {addToCartMutation.isPending ? "Adding to Cart..." : "Add to Cart"}
            </LuxuryButton>

            <div className="mt-12 space-y-4 text-sm text-muted-foreground font-light">
              <p>✓ Free insured shipping on all orders</p>
              <p>✓ 30-day return policy</p>
              <p>✓ Certificate of authenticity included</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
