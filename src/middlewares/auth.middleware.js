import jwt from "jsonwebtoken";
import { db } from "../db.js";

// El rol se toma de la base de datos en cada petición, no del token.
export async function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith("Bearer ")) {
        return res.status(401).json({ error: "No autorizado. Debes enviar un token" });
    }

    const token = encabezado.split(" ")[1];

    let datos;
    try {
        datos = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ error: "Token inválido o expirado" });
    }

    try {
        const [filas] = await db.query(
            "SELECT id, correo, rol FROM usuarios WHERE id = ?",
            [datos.id]
        );

        if (filas.length === 0) {
            return res.status(401).json({ error: "El usuario del token ya no existe" });
        }

        req.usuario = filas[0];
        next();
    } catch (error) {
        console.error("Error al consultar el usuario:", error);
        return res.status(500).json({ error: "Error en la base de datos" });
    }
}

export function soloAdmin(req, res, next) {
    if (req.usuario.rol !== "admin") {
        return res.status(403).json({ error: "Solo un administrador puede realizar esta acción" });
    }
    next();
}