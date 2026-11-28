import express from "express";
import cors from "cors";
import { db } from "./db.js";
import authRoutes from "./routes/auth.routes.js";
import { verificarToken } from "./middlewares/auth.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.set("json spaces", 2);
app.use(express.json());
app.use("/auth", authRoutes);
app.use(verificarToken);
const ERROR_BD = { error: "Error en la base de datos" };
const ESTADOS = ["activo", "inactivo", "mantenimiento"];

// Devuelve UN mensaje POR CAMPO con error: { nombre: "...", zona: "..." }
// Si el objeto sale vacío, los datos son válidos.
function validarDispositivo(datos) {
  const errores = {};

  if (typeof datos.nombre !== "string" || datos.nombre.trim().length < 3) {
    errores.nombre = "El nombre es obligatorio (mínimo 3 caracteres)";
  }
  if (typeof datos.zona !== "string" || datos.zona.trim() === "") {
    errores.zona = "La zona es obligatoria";
  }
  if (!ESTADOS.includes(datos.estado)) {
    errores.estado = "El estado debe ser: activo, inactivo o mantenimiento";
  }
  if (typeof datos.litros_base !== "number" || datos.litros_base < 0) {
    errores.litros_base = "Los litros base deben ser un número mayor o igual a 0";
  }
  if (typeof datos.litros_consumidos !== "number" || datos.litros_consumidos < 0) {
    errores.litros_consumidos = "Los litros consumidos deben ser un número mayor o igual a 0";
  }

  return errores;
}

// 1. GET /dispositivos  -> SELECT
app.get("/dispositivos", async (req, res) => {
  try {
    const [filas] = await db.query("SELECT * FROM dispositivos");
    res.status(200).json(filas);
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// 2. GET /dispositivos/:id  -> SELECT ... WHERE
app.get("/dispositivos/:id", async (req, res) => {
  try {
    const [filas] = await db.query(
      "SELECT * FROM dispositivos WHERE id = ?",
      [req.params.id]
    );

    if (filas.length === 0) {
      return res.status(404).json({ error: "Dispositivo no encontrado" });
    }

    res.status(200).json(filas[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// 3. POST /dispositivos  -> INSERT
app.post("/dispositivos", verificarToken, async (req, res) => {
  try {
    const datos = req.body ?? {};
    const errores = validarDispositivo(datos);

    if (Object.keys(errores).length > 0) {
      return res.status(400).json({ error: "Datos inválidos", errores });
    }

    const { nombre, zona, estado, litros_base, litros_consumidos } = datos;

    const [resultado] = await db.query(
      "INSERT INTO dispositivos (nombre, zona, estado, litros_base, litros_consumidos) VALUES (?, ?, ?, ?, ?)",
      [nombre.trim(), zona.trim(), estado, litros_base, litros_consumidos]
    );

    res.status(201).json({
      id: resultado.insertId,
      nombre: nombre.trim(),
      zona: zona.trim(),
      estado,
      litros_base,
      litros_consumidos
    });
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// 4. PUT /dispositivos/:id  -> UPDATE (reemplaza todos los campos)
app.put("/dispositivos/:id", verificarToken, async (req, res) => {
  try {
    const datos = req.body ?? {};
    const errores = validarDispositivo(datos);

    if (Object.keys(errores).length > 0) {
      return res.status(400).json({ error: "Datos inválidos", errores });
    }

    const { nombre, zona, estado, litros_base, litros_consumidos } = datos;

    const [resultado] = await db.query(
      "UPDATE dispositivos SET nombre = ?, zona = ?, estado = ?, litros_base = ?, litros_consumidos = ? WHERE id = ?",
      [nombre.trim(), zona.trim(), estado, litros_base, litros_consumidos, req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "Dispositivo no encontrado" });
    }

    res.status(200).json({
      id: Number(req.params.id),
      nombre: nombre.trim(),
      zona: zona.trim(),
      estado,
      litros_base,
      litros_consumidos
    });
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// 5. PATCH /dispositivos/:id  -> UPDATE (solo los campos enviados)
app.patch("/dispositivos/:id", verificarToken, async (req, res) => {
  try {
    const datos = req.body ?? {};
    const camposPermitidos = ["nombre", "zona", "estado", "litros_base", "litros_consumidos"];
    const camposRecibidos = Object.keys(datos);

    if (
      camposRecibidos.length === 0 ||
      camposRecibidos.some((campo) => !camposPermitidos.includes(campo))
    ) {
      return res.status(400).json({
        error: "Datos inválidos",
        errores: { general: "Envía al menos un campo válido: " + camposPermitidos.join(", ") }
      });
    }

    // Se lee el dispositivo actual para combinarlo con los campos enviados
    const [filas] = await db.query(
      "SELECT * FROM dispositivos WHERE id = ?",
      [req.params.id]
    );

    if (filas.length === 0) {
      return res.status(404).json({ error: "Dispositivo no encontrado" });
    }

    const actual = filas[0];
    const nombre = datos.nombre ?? actual.nombre;
    const zona = datos.zona ?? actual.zona;
    const estado = datos.estado ?? actual.estado;
    const litros_base = datos.litros_base ?? actual.litros_base;
    const litros_consumidos = datos.litros_consumidos ?? actual.litros_consumidos;

    const errores = validarDispositivo({ nombre, zona, estado, litros_base, litros_consumidos });

    if (Object.keys(errores).length > 0) {
      return res.status(400).json({ error: "Datos inválidos", errores });
    }

    await db.query(
      "UPDATE dispositivos SET nombre = ?, zona = ?, estado = ?, litros_base = ?, litros_consumidos = ? WHERE id = ?",
      [nombre.trim(), zona.trim(), estado, litros_base, litros_consumidos, req.params.id]
    );

    res.status(200).json({
      id: actual.id,
      nombre: nombre.trim(),
      zona: zona.trim(),
      estado,
      litros_base,
      litros_consumidos
    });
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// 6. DELETE /dispositivos/:id  -> DELETE
app.delete("/dispositivos/:id", verificarToken, async (req, res) => {
  try {
    const [resultado] = await db.query(
      "DELETE FROM dispositivos WHERE id = ?",
      [req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "Dispositivo no encontrado" });
    }

    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json(ERROR_BD);
  }
});

// Arranque del servidor
app.listen(PORT, (error) => {
  if (error) {
    console.error(`No se pudo iniciar en el puerto ${PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`Servidor listo en http://localhost:${PORT}`);
});