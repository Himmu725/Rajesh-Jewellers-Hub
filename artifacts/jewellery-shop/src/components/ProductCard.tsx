import { Product, useAddToCart } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatPrice } from "@/lib/utils";
import { LuxuryButton } from "./ui/LuxuryButton";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Added to Cart",
          description: `${product.name} has been added to your cart.`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to add item. Please try again.",
        });
      }
    }
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to add items to your cart.",
      });
      return;
    }
    addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } });
  };

  const imageSrc = product.imageUrl || `https://picsum.photos/seed/${product.id}/600/600`;

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative overflow-hidden bg-background">
        <div className="aspect-square overflow-hidden">
          <img 
            src={imageSrc} 
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </div>
        <div className="absolute top-4 left-4">
          <span className="bg-background/90 backdrop-blur-sm px-3 py-1 text-xs uppercase tracking-widest text-foreground">
            {product.category}
          </span>
        </div>
        
        <div className="p-4 flex flex-col gap-2">
          <h3 className="font-display text-lg text-foreground group-hover:text-primary transition-colors truncate">
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm font-medium">
            {formatPrice(product.price)}
          </p>
          
          <LuxuryButton 
            variant="outline" 
            size="sm" 
            className="w-full mt-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
            onClick={handleAddToCart}
            disabled={addToCartMutation.isPending}
          >
            {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </LuxuryButton>
        </div>
      </div>
    </Link>
  );
}
