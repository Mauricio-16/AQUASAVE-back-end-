import jwt from "jsonwebtoken";

export function verificarToken(req, res, next) {

    const encabezado = req.headers.authorization;

    if (!encabezado || !encabezado.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "No autorizado. Debes enviar un token"
        });
    }

    const token = encabezado.split(" ")[1];

    try {
        const usuario = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = usuario;

        next();

    } catch (error) {
        return res.status(401).json({
            error: "Token inválido o expirado"
        });
    }
}