const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");
const {
  parseId,
  isValidId,
  isValidName,
  isValidEmail,
  isValidPassword,
} = require("../utils/validators");

const router = express.Router();
router.use(requireAuth, requireRole("owner", "admin"));

const MANAGEABLE_ROLES = {
  owner: ["admin", "cashier", "cook"],
  admin: ["cashier", "cook"],
};

function canManage(actorRole, targetRole) {
  return MANAGEABLE_ROLES[actorRole]?.includes(targetRole) ?? false;
}

async function findTarget(id, businessId) {
  const result = await pool.query(
    "SELECT id, role FROM users WHERE id = $1 AND business_id = $2",
    [id, businessId],
  );
  return result.rows[0];
}


router.get("/", async (req, res) => {
    const sql = "SELECT id, name, email, role, is_active FROM users WHERE business_id = $1 ORDER BY id";

  try {
    const result = await pool.query(sql, [req.user.businessId]);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener los empleados" });
  }
});

router.post("/", async (req, res) => {
  const { name, email, role, password } = req.body ?? {};


  if (!isValidName(name) || !isValidEmail(email) || !isValidPassword(password) || typeof role !== "string" ) {
    return res.status(400).json({ error: "Nombre, email, contraseña o rol no válidos" });
  }
  if (!canManage(req.user.role, role)) {
    return res.status(403).json({ error: "No puedes asignar ese rol" });
  }
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (business_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, is_active",
      [req.user.businessId, cleanName, cleanEmail, passwordHash, role],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
  return res.status(409).json({ error: "Este correo ya está en uso" });
}
    console.error(error);
    res.status(500).json({ error: "Error al crear al empleado" });
  }
 });

router.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const { name, role, } = req.body ?? {};

  if (!isValidId(id) || !isValidName(name) || typeof role !== "string") {
    return res.status(400).json({ error: "Id, nombre o rol no válidos" });
  }

  try {
    const target = await findTarget(id, req.user.businessId);
    if (!target) {
      return res.status(404).json({ error: "Empleado no encontrado" });
    }
    if (target.id === req.user.id) {
      return res.status(403).json({ error: "No puedes modificarte a ti mismo" });
    }
    if (!canManage(req.user.role, target.role) || !canManage(req.user.role, role)) {
      return res.status(403).json({ error: "No tienes permiso para esta acción" });
    }

    const result = await pool.query(
      "UPDATE users SET name = $1, role = $2, updated_at = now() WHERE id = $3 AND business_id = $4 RETURNING id, name, email, role, is_active",
      [name.trim(), role, id, req.user.businessId],
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar al empleado" });
  }
});

router.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const { is_active } = req.body ?? {};

  if (!isValidId(id) || typeof is_active !== "boolean") {
    return res.status(400).json({ error: "Id o is_active no válidos" });
  }

  try {
    const target = await findTarget(id, req.user.businessId);
    if (!target) {
      return res.status(404).json({ error: "Empleado no encontrado" });
    }
    if (target.id === req.user.id) {
      return res.status(403).json({ error: "No puedes modificarte a ti mismo" });
    }
    if (!canManage(req.user.role, target.role)) {
      return res.status(403).json({ error: "No tienes permiso para esta acción" });
    }

    const result = await pool.query(
      "UPDATE users SET is_active = $1, updated_at = now() WHERE id = $2 AND business_id = $3 RETURNING id, name, email, role, is_active",
      [is_active, id, req.user.businessId],
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cambiar el estado del empleado" });
  }
});

module.exports = router;