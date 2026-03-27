import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, ilike, gte, lte, and, SQL } from "drizzle-orm";

const router: IRouter = Router();

// GET /products
router.get("/products", async (req, res): Promise<void> => {
  const { category, search, minPrice, maxPrice } = req.query;

  const conditions: SQL[] = [];

  if (category && typeof category === "string" && category !== "All") {
    conditions.push(eq(productsTable.category, category));
  }

  if (search && typeof search === "string") {
    conditions.push(ilike(productsTable.name, `%${search}%`));
  }

  if (minPrice) {
    conditions.push(gte(productsTable.price, String(minPrice)));
  }

  if (maxPrice) {
    conditions.push(lte(productsTable.price, String(maxPrice)));
  }

  const products = conditions.length > 0
    ? await db.select().from(productsTable).where(and(...conditions))
    : await db.select().from(productsTable);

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

// GET /products/:id
router.get("/products/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product ID" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id)).limit(1);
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

export default router;
