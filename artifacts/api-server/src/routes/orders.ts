import { Router, type IRouter } from "express";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function buildOrderResponse(orderId: number) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
  if (!order) return null;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);

  const items = await db
    .select()
    .from(orderItemsTable)
    .innerJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .where(eq(orderItemsTable.orderId, orderId));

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
    items: items.map(({ order_items, products }) => ({
      id: order_items.id,
      productId: order_items.productId,
      quantity: order_items.quantity,
      price: parseFloat(order_items.price),
      product: {
        id: products.id,
        name: products.name,
        description: products.description,
        price: parseFloat(products.price),
        category: products.category,
        imageUrl: products.imageUrl,
        stock: products.stock,
        createdAt: products.createdAt.toISOString(),
      },
    })),
  };
}

// GET /orders
router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, userId)).orderBy(ordersTable.createdAt);

  const orderResponses = await Promise.all(orders.map(o => buildOrderResponse(o.id)));
  res.json(orderResponses.filter(Boolean));
});

// POST /orders
router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const { shippingAddress } = req.body;

  if (!shippingAddress) {
    res.status(400).json({ error: "Shipping address is required" });
    return;
  }

  const cartItems = await db
    .select()
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const total = cartItems.reduce((sum, { cart_items, products }) =>
    sum + parseFloat(products.price) * cart_items.quantity, 0);

  const [order] = await db.insert(ordersTable).values({
    userId,
    status: "confirmed",
    total: total.toFixed(2),
    shippingAddress,
  }).returning();

  await db.insert(orderItemsTable).values(
    cartItems.map(({ cart_items, products }) => ({
      orderId: order.id,
      productId: cart_items.productId,
      quantity: cart_items.quantity,
      price: products.price,
    }))
  );

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

  const orderResponse = await buildOrderResponse(order.id);
  res.status(201).json(orderResponse);
});

// GET /orders/:id
router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid order ID" });
    return;
  }

  const orderResponse = await buildOrderResponse(id);
  if (!orderResponse) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (orderResponse.userId !== req.user!.userId && !req.user!.isAdmin) {
    res.status(401).json({ error: "Access denied" });
    return;
  }

  res.json(orderResponse);
});

export default router;
