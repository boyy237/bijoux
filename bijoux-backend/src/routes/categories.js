import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

router.get("/", async (req, res, next) => {
  try {
    const { rows: categories } = await pool.query(`
      SELECT c.*, COUNT(DISTINCT p.id) AS products_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.id ASC
    `);
    const { rows: subcategories } = await pool.query(`
      SELECT s.*, COUNT(DISTINCT p.id) AS products_count
      FROM subcategories s
      LEFT JOIN products p ON p.subcategory_id = s.id
      GROUP BY s.id
      ORDER BY s.id ASC
    `);

    const result = categories.map((cat) => ({
      ...cat,
      products_count: Number(cat.products_count),
      subcategories: subcategories
        .filter((subcategory) => subcategory.category_id === cat.id)
        .map((subcategory) => ({
          ...subcategory,
          products_count: Number(subcategory.products_count),
        })),
    }));

    res.json({ categories: result });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const tagline = typeof req.body?.tagline === "string" ? req.body.tagline.trim() : "";
  const image = typeof req.body?.image === "string" ? req.body.image.trim() : "";
  const slug = slugify(name);
  const subcategoryNames = req.body?.subcategories ?? ["Général"];

  if (!name || !slug) {
    return res.status(400).json({ error: "Le nom de la catégorie est obligatoire." });
  }
  if (!image) {
    return res.status(400).json({ error: "Importez une image de couverture pour la catégorie." });
  }
  if (name.length > 100 || tagline.length > 200) {
    return res.status(400).json({ error: "Le nom ou la description est trop long." });
  }
  if (
    !Array.isArray(subcategoryNames) ||
    subcategoryNames.length === 0 ||
    subcategoryNames.length > 20 ||
    subcategoryNames.some((subcategory) => typeof subcategory !== "string" || !subcategory.trim() || subcategory.trim().length > 100)
  ) {
    return res.status(400).json({ error: "Ajoutez entre 1 et 20 sous-catégories valides." });
  }

  const subcategoriesToCreate = subcategoryNames.map((subcategoryName) => ({
    name: subcategoryName.trim(),
    slug: slugify(subcategoryName),
  }));
  if (subcategoriesToCreate.some((subcategory) => !subcategory.slug)) {
    return res.status(400).json({ error: "Chaque sous-catégorie doit avoir un nom valide." });
  }
  if (new Set(subcategoriesToCreate.map((subcategory) => subcategory.slug)).size !== subcategoriesToCreate.length) {
    return res.status(409).json({ error: "Les noms des sous-catégories doivent être différents." });
  }

  let client;
  let transactionOpen = false;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    transactionOpen = true;
    const { rows } = await client.query(
      "INSERT INTO categories (slug, name, tagline, image) VALUES ($1, $2, $3, $4) RETURNING *",
      [slug, name, tagline, image]
    );
    const category = rows[0];
    const subcategories = [];
    for (const subcategory of subcategoriesToCreate) {
      const { rows: created } = await client.query(
        "INSERT INTO subcategories (category_id, slug, name) VALUES ($1, $2, $3) RETURNING *",
        [category.id, subcategory.slug, subcategory.name]
      );
      subcategories.push({ ...created[0], products_count: 0 });
    }
    await client.query("COMMIT");
    transactionOpen = false;

    res.status(201).json({
      category: { ...category, products_count: 0, subcategories },
    });
  } catch (error) {
    if (client && transactionOpen) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (error.code === "23505") {
      return res.status(409).json({ error: "Une catégorie avec ce nom existe déjà." });
    }
    return next(error);
  } finally {
    client?.release();
  }
});

router.put("/:slug", requireAdmin, async (req, res, next) => {
  const image = typeof req.body?.image === "string" ? req.body.image.trim() : "";
  if (!image) {
    return res.status(400).json({ error: "Importez une image de couverture valide." });
  }

  try {
    const { rows } = await pool.query(
      "UPDATE categories SET image = $1 WHERE slug = $2 RETURNING *",
      [image, req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ error: "Catégorie introuvable." });
    res.json({ category: rows[0] });
  } catch (error) {
    next(error);
  }
});

router.delete("/:slug", requireAdmin, async (req, res, next) => {
  let client;
  let transactionOpen = false;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    transactionOpen = true;
    const { rows } = await client.query(
      "SELECT id FROM categories WHERE slug = $1 FOR UPDATE",
      [req.params.slug]
    );
    if (!rows[0]) {
      await client.query("ROLLBACK");
      transactionOpen = false;
      return res.status(404).json({ error: "Catégorie introuvable." });
    }

    await client.query("DELETE FROM products WHERE category_id = $1", [rows[0].id]);
    await client.query("DELETE FROM categories WHERE id = $1", [rows[0].id]);
    await client.query("COMMIT");
    transactionOpen = false;
    res.json({ success: true });
  } catch (error) {
    if (client && transactionOpen) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    return next(error);
  } finally {
    client?.release();
  }
});

router.delete("/:categorySlug/subcategories/:subcategorySlug", requireAdmin, async (req, res, next) => {
  let client;
  let transactionOpen = false;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    transactionOpen = true;

    const { rows: categories } = await client.query(
      "SELECT id FROM categories WHERE slug = $1 FOR UPDATE",
      [req.params.categorySlug]
    );
    if (!categories[0]) {
      await client.query("ROLLBACK");
      transactionOpen = false;
      return res.status(404).json({ error: "Catégorie introuvable." });
    }

    const { rows: subcategories } = await client.query(
      "SELECT id FROM subcategories WHERE category_id = $1 AND slug = $2 FOR UPDATE",
      [categories[0].id, req.params.subcategorySlug]
    );
    if (!subcategories[0]) {
      await client.query("ROLLBACK");
      transactionOpen = false;
      return res.status(404).json({ error: "Sous-catégorie introuvable." });
    }

    const { rows: counts } = await client.query(
      "SELECT COUNT(*) AS total FROM subcategories WHERE category_id = $1",
      [categories[0].id]
    );
    if (Number(counts[0].total) <= 1) {
      await client.query("ROLLBACK");
      transactionOpen = false;
      return res.status(409).json({ error: "Une catégorie doit garder au moins une sous-catégorie." });
    }

    const { rowCount: deletedProducts } = await client.query(
      "DELETE FROM products WHERE subcategory_id = $1",
      [subcategories[0].id]
    );
    await client.query("DELETE FROM subcategories WHERE id = $1", [subcategories[0].id]);
    await client.query("COMMIT");
    transactionOpen = false;
    res.json({ success: true, deletedProducts });
  } catch (error) {
    if (client && transactionOpen) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    return next(error);
  } finally {
    client?.release();
  }
});

export default router;
