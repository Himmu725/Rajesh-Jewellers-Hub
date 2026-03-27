import { useRoute, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/utils";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:id");
  const orderId = parseInt(params?.id || "0");

  const { data: order, isLoading, error } = useGetOrder(orderId);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  if (error || !order) return <div className="min-h-screen flex items-center justify-center font-display text-2xl text-destructive">Order not found</div>;

  return (
    <div className="bg-background min-h-screen py-20 px-4">
      <div className="max-w-3xl mx-auto bg-card border border-border p-8 md:p-12 shadow-2xl text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2 size={40} />
          </div>
        </div>
        
        <h1 className="font-display text-4xl mb-4 text-foreground">Thank You for Your Order</h1>
        <p className="text-muted-foreground mb-8">Your elegant piece is being prepared for dispatch.</p>
        
        <div className="bg-muted/30 border border-border p-6 text-left mb-8 rounded-sm">
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <span className="text-muted-foreground block mb-1">Order Number</span>
              <span className="font-medium text-foreground">#{order.id.toString().padStart(6, '0')}</span>
            </div>
            <div>
              <span className="text-muted-foreground block mb-1">Date</span>
              <span className="font-medium text-foreground">{format(new Date(order.createdAt), "MMMM dd, yyyy")}</span>
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground block mb-1">Shipping To</span>
              <span className="font-medium text-foreground">{order.shippingAddress}</span>
            </div>
          </div>
          
          <div className="h-px w-full bg-border mb-6"></div>
          
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-4">
                  <span className="text-muted-foreground">{item.quantity}x</span>
                  <span className="font-medium text-foreground">{item.product.name}</span>
                </div>
                <span className="text-foreground">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="h-px w-full bg-border my-6"></div>
          
          <div className="flex justify-between items-center font-display text-xl text-primary">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <LuxuryButton asChild className="w-full sm:w-auto">
          <Link href="/shop">Continue Shopping</Link>
        </LuxuryButton>
      </div>
    </div>
  );
}
