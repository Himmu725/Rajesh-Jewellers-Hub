import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function getUserCart(userId: number) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, userId));

  const cartItems = items.map(({ cart_items, products }) => ({
    id: cart_items.id,
    productId: cart_items.productId,
    quantity: cart_items.quantity,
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
  }));

  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return { items: cartItems, total };
}

// GET /cart
router.get("/cart", requireAuth, async (req, res): Promise<void> => {
  const cart = await getUserCart(req.user!.userId);
  res.json(cart);
});

// POST /cart/add
router.post("/cart/add", requireAuth, async (req, res): Promise<void> => {
  const { productId, quantity } = req.body;
  const userId = req.user!.userId;

  if (!productId || !quantity) {
    res.status(400).json({ error: "productId and quantity are required" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)))
    .limit(1);

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ userId, productId, quantity });
  }

  const cart = await getUserCart(userId);
  res.json(cart);
});

// PUT /cart/update/:productId
router.put("/cart/update/:productId", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const productId = parseInt(rawId, 10);
  const userId = req.user!.userId;
  const { quantity } = req.body;

  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  if (quantity <= 0) {
    await db
      .delete(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));
  } else {
    await db
      .update(cartItemsTable)
      .set({ quantity })
      .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));
  }

  const cart = await getUserCart(userId);
  res.json(cart);
});

// DELETE /cart/remove/:productId
router.delete("/cart/remove/:productId", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const productId = parseInt(rawId, 10);
  const userId = req.user!.userId;

  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  await db
    .delete(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));

  const cart = await getUserCart(userId);
  res.json(cart);
});

export default router;
