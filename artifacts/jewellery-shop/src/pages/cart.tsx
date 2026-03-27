import { useGetCart, useUpdateCartItem, useRemoveFromCart, usePlaceOrder } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { formatPrice } from "@/lib/utils";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { Minus, Plus, Trash2, Shield } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/Input";

export default function Cart() {
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [shippingAddress, setShippingAddress] = useState("");

  const { data: cart, isLoading } = useGetCart({
    query: { enabled: !!token }
  });

  const updateMutation = useUpdateCartItem({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/cart"] }) }
  });

  const removeMutation = useRemoveFromCart({
    mutation: { 
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        toast({ title: "Item removed" });
      } 
    }
  });

  const orderMutation = usePlaceOrder({
    mutation: {
      onSuccess: (order) => {
        toast({ title: "Order placed successfully!" });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
        setLocation(`/order-confirmation/${order.id}`);
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Checkout failed", description: err.error?.error || "Unknown error" });
      }
    }
  });

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="font-display text-3xl mb-4">Your Cart</h2>
        <p className="text-muted-foreground mb-8">Please log in to view your cart.</p>
        <LuxuryButton asChild><Link href="/login">Login</Link></LuxuryButton>
      </div>
    );
  }

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="font-display text-3xl mb-4">Your Cart is Empty</h2>
        <p className="text-muted-foreground mb-8">Discover our latest collections and find something you love.</p>
        <LuxuryButton asChild><Link href="/shop">Continue Shopping</Link></LuxuryButton>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!shippingAddress.trim()) {
      toast({ variant: "destructive", title: "Address Required", description: "Please provide a shipping address." });
      return;
    }
    orderMutation.mutate({ data: { shippingAddress } });
  };

  return (
    <div className="bg-background min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl mb-12">Shopping Bag</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-8">
            <div className="hidden sm:grid grid-cols-12 gap-4 pb-4 border-b border-border text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-3 text-right">Total</div>
              <div className="col-span-1"></div>
            </div>

            {cart.items.map((item) => (
              <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center py-6 border-b border-border/50">
                <div className="sm:col-span-6 flex items-center gap-6">
                  <div className="w-24 h-24 bg-muted flex-shrink-0">
                    <img src={item.product.imageUrl || `https://picsum.photos/seed/${item.product.id}/200`} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg mb-1">{item.product.name}</h3>
                    <p className="text-muted-foreground text-sm">{formatPrice(item.product.price)}</p>
                  </div>
                </div>

                <div className="sm:col-span-2 flex justify-center items-center gap-3">
                  <button 
                    onClick={() => updateMutation.mutate({ productId: item.productId, data: { quantity: Math.max(1, item.quantity - 1) } })}
                    disabled={item.quantity <= 1 || updateMutation.isPending}
                    className="p-1 hover:text-primary transition-colors disabled:opacity-50"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button 
                    onClick={() => updateMutation.mutate({ productId: item.productId, data: { quantity: item.quantity + 1 } })}
                    disabled={updateMutation.isPending}
                    className="p-1 hover:text-primary transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="sm:col-span-3 text-right font-medium">
                  {formatPrice(item.product.price * item.quantity)}
                </div>

                <div className="sm:col-span-1 text-right sm:text-center">
                  <button 
                    onClick={() => removeMutation.mutate({ productId: item.productId })}
                    disabled={removeMutation.isPending}
                    className="text-muted-foreground hover:text-destructive transition-colors p-2"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-muted/30 p-8 border border-border">
              <h2 className="font-display text-2xl mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-8 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="h-px w-full bg-border my-4"></div>
                <div className="flex justify-between font-display text-xl text-primary">
                  <span>Total</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <label className="text-sm font-medium uppercase tracking-widest text-muted-foreground">Shipping Address</label>
                <Input 
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter full address..."
                  className="bg-background"
                />
              </div>

              <LuxuryButton 
                className="w-full" 
                onClick={handleCheckout}
                disabled={orderMutation.isPending}
              >
                {orderMutation.isPending ? "Processing..." : "Proceed to Checkout"}
              </LuxuryButton>
              
              <div className="mt-6 flex justify-center items-center gap-2 text-xs text-muted-foreground">
                <Shield size={14} /> Secure Encrypted Checkout
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
