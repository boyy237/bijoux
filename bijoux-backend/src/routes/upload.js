import { Router } from "express";
import multer from "multer";
import { requireAdmin } from "../middleware/auth.js";
import { uploadImageBuffer } from "../services/cloudinary.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype);
    cb(ok ? null : new Error("Format d'image non supporté."), ok);
  },
});

router.post("/", requireAdmin, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Aucun fichier reçu." });

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return res.status(500).json({
      error: "Cloudinary n'est pas configuré. Renseigne CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET dans .env.",
    });
  }

  try {
    const result = await uploadImageBuffer(req.file.buffer);
    res.status(201).json({ url: result.secure_url });
  } catch (err) {
    console.error("Échec de l'upload Cloudinary :", err.message);
    res.status(502).json({
      error: "Cloudinary a refusé l'image. Vérifie les identifiants Cloudinary et les journaux du backend.",
    });
  }
});

export default router;
