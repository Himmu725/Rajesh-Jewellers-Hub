import { Router, type IRouter } from "express";
import { db, productsTable, ordersTable, orderItemsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router: IRouter = Router();

// GET /admin/products
router.get("/admin/products", requireAdmin, async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).orderBy(productsTable.createdAt);
  res.json(products.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: parseFloat(p.price),
    category: p.category,
    imageUrl: p.imageUrl,
    stock: p.stock,
    createdAt: p.createdAt.toISOString(),
  })));
});

// POST /admin/products
router.post("/admin/products", requireAdmin, async (req, res): Promise<void> => {
  const { name, description, price, category, imageUrl, stock } = req.body;

  if (!name || !description || !price || !category || !imageUrl || stock === undefined) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    name,
    description,
    price: String(price),
    category,
    imageUrl,
    stock: Number(stock),
  }).returning();

  res.status(201).json({
    id: product.id,
    name: product.name,
    description: product.description,
    price: parseFloat(product.price),
    category: product.category,
    imageUrl: product.imageUrl,
    stock: product.stock,
    createdAt: product.createdAt.toISOString(),
  });
});

// PUT /admin/products/:id
router.put("/admin/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const { name, description, price, category, imageUrl, stock } = req.body;

  const [product] = await db
    .update(productsTable)
    .set({ name, description, price: String(price), category, imageUrl, stock: Number(stock) })
    .where(eq(productsTable.id, id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({
    id: product.id,
    name: product.name,
    description: product.description,
    price: parseFloat(product.price),
    category: product.category,
    imageUrl: product.imageUrl,
    stock: product.stock,
    createdAt: product.createdAt.toISOString(),
  });
});

// DELETE /admin/products/:id
router.delete("/admin/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const [product] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json({ message: "Product deleted successfully" });
});

// GET /admin/orders
router.get("/admin/orders", requireAdmin, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);

  const orderResponses = await Promise.all(orders.map(async (order) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);
    const items = await db
      .select()
      .from(orderItemsTable)
      .where(eq(orderItemsTable.orderId, order.id));

    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      total: parseFloat(order.total),
      shippingAddress: order.shippingAddress,
      createdAt: order.createdAt.toISOString(),
      user: user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt.toISOString(),
      } : undefined,
      items: items.map(item => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: parseFloat(item.price),
        product: { id: item.productId, name: "", description: "", price: parseFloat(item.price), category: "", imageUrl: "", stock: 0, createdAt: "" },
      })),
    };
  }));

  res.json(orderResponses);
});

export default router;
