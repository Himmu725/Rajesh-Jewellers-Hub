import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { Package } from "lucide-react";

export default function Orders() {
  const { user, token } = useAuth();
  
  const { data: orders, isLoading } = useListOrders({
    query: { enabled: !!token }
  });

  if (!user) return null; // Route should be protected

  if (isLoading) return <div className="min-h-screen flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="bg-background min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-4xl mb-12 border-b border-border pb-6">Order History</h1>

        {!orders || orders.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border">
            <Package size={48} className="mx-auto text-muted-foreground mb-4" />
            <h2 className="font-display text-2xl mb-2">No Orders Yet</h2>
            <p className="text-muted-foreground mb-6">You haven't placed any orders with us.</p>
            <Link href="/shop" className="text-primary hover:underline tracking-widest uppercase text-sm font-semibold">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <div key={order.id} className="bg-card border border-border overflow-hidden">
                <div className="bg-muted/50 px-6 py-4 border-b border-border flex flex-wrap justify-between gap-4 text-sm">
                  <div>
                    <span className="block text-muted-foreground mb-1">Order Placed</span>
                    <span className="font-medium">{format(new Date(order.createdAt), "MMM dd, yyyy")}</span>
                  </div>
                  <div>
                    <span className="block text-muted-foreground mb-1">Total</span>
                    <span className="font-medium">{formatPrice(order.total)}</span>
                  </div>
                  <div>
                    <span className="block text-muted-foreground mb-1">Status</span>
                    <span className="uppercase tracking-wider text-primary font-semibold">{order.status}</span>
                  </div>
                  <div className="text-right flex-grow">
                    <span className="block text-muted-foreground mb-1">Order #</span>
                    <span className="font-medium">{order.id.toString().padStart(6, '0')}</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="space-y-6">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-6 items-center">
                        <div className="w-20 h-20 bg-muted flex-shrink-0">
                          <img src={item.product.imageUrl || `https://picsum.photos/seed/${item.product.id}/200`} alt={item.product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow">
                          <Link href={`/product/${item.productId}`} className="font-display text-lg hover:text-primary transition-colors">
                            {item.product.name}
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1">Qty: {item.quantity}</p>
                        </div>
                        <div className="font-medium text-right">
                          {formatPrice(item.price)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
