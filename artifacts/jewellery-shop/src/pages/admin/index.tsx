import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useAdminListProducts, useAdminListOrders, useAdminDeleteProduct, useAdminCreateProduct, useAdminUpdateProduct } from "@workspace/api-client-react";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { Input } from "@/components/ui/Input";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(0, "Price must be positive"),
  category: z.string().min(1, "Category is required"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0),
});

type ProductForm = z.infer<typeof productSchema>;

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<"products" | "orders">("products");
  
  if (!user || !user.isAdmin) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex justify-between items-center">
          <h1 className="font-display text-3xl text-primary">Admin Console</h1>
          <div className="flex gap-4">
            <button 
              onClick={() => setTab("products")}
              className={`uppercase tracking-widest text-sm font-semibold transition-colors pb-2 border-b-2 ${tab === "products" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Inventory
            </button>
            <button 
              onClick={() => setTab("orders")}
              className={`uppercase tracking-widest text-sm font-semibold transition-colors pb-2 border-b-2 ${tab === "orders" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Orders
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {tab === "products" ? <ProductsManager /> : <OrdersManager />}
      </div>
    </div>
  );
}

function ProductsManager() {
  const { data: products, isLoading } = useAdminListProducts();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const deleteMutation = useAdminDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product deleted" });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      }
    }
  });

  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", description: "", price: 0, category: "", imageUrl: "", stock: 1 }
  });

  const createMutation = useAdminCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created" });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
        setIsFormOpen(false);
        form.reset();
      }
    }
  });

  const updateMutation = useAdminUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product updated" });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
        setIsFormOpen(false);
        setEditingId(null);
        form.reset();
      }
    }
  });

  const onSubmit = (data: ProductForm) => {
    // If no image URL provided, send empty string to trigger fallback in UI later
    const payload = { ...data, imageUrl: data.imageUrl || "" };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    form.reset({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl || "",
      stock: product.stock
    });
    setIsFormOpen(true);
  };

  if (isLoading) return <div>Loading inventory...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-display text-2xl">Manage Inventory</h2>
        <LuxuryButton onClick={() => { setEditingId(null); form.reset(); setIsFormOpen(true); }} size="sm" className="gap-2">
          <Plus size={16} /> Add Piece
        </LuxuryButton>
      </div>

      {isFormOpen && (
        <div className="bg-card border border-border p-6 mb-8">
          <h3 className="font-display text-xl mb-6 text-primary">{editingId ? "Edit Piece" : "Add New Piece"}</h3>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input placeholder="Product Name" {...form.register("name")} />
              <Input placeholder="Category" {...form.register("category")} />
              <Input type="number" placeholder="Price" {...form.register("price")} />
              <Input type="number" placeholder="Stock" {...form.register("stock")} />
              <Input placeholder="Image URL (optional)" className="md:col-span-2" {...form.register("imageUrl")} />
              <textarea 
                className="flex min-h-[100px] w-full border border-border bg-transparent px-4 py-2 text-sm md:col-span-2 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary"
                placeholder="Description"
                {...form.register("description")}
              />
            </div>
            <div className="flex justify-end gap-4 mt-6">
              <LuxuryButton type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</LuxuryButton>
              <LuxuryButton type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                Save Details
              </LuxuryButton>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card border border-border overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-muted/50 text-muted-foreground uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4 font-medium">ID</th>
              <th className="px-6 py-4 font-medium">Product</th>
              <th className="px-6 py-4 font-medium">Category</th>
              <th className="px-6 py-4 font-medium">Price</th>
              <th className="px-6 py-4 font-medium">Stock</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {products?.map((p) => (
              <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 text-muted-foreground">#{p.id}</td>
                <td className="px-6 py-4 font-medium text-foreground">{p.name}</td>
                <td className="px-6 py-4">{p.category}</td>
                <td className="px-6 py-4">{formatPrice(p.price)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-sm text-xs font-bold ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-destructive/10 text-destructive'}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-4">
                  <button onClick={() => handleEdit(p)} className="text-muted-foreground hover:text-primary transition-colors">
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => { if(confirm("Delete this product?")) deleteMutation.mutate({ id: p.id }); }} 
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersManager() {
  const { data: orders, isLoading } = useAdminListOrders();

  if (isLoading) return <div>Loading orders...</div>;

  return (
    <div>
      <h2 className="font-display text-2xl mb-8">All Orders</h2>
      <div className="bg-card border border-border overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-muted/50 text-muted-foreground uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4 font-medium">Order ID</th>
              <th className="px-6 py-4 font-medium">Customer ID</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Total</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {orders?.map((o) => (
              <tr key={o.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 text-foreground font-medium">#{o.id}</td>
                <td className="px-6 py-4 text-muted-foreground">{o.userId}</td>
                <td className="px-6 py-4 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-foreground">{formatPrice(o.total)}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
            {(!orders || orders.length === 0) && (
               <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
