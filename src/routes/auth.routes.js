import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = express.Router();

// POST /auth/registro
router.post("/registro", async (req, res) => {
    try {
        const { nombre, correo, password } = req.body ?? {};

        const errores = {};

        // Validar nombre
        if (typeof nombre !== "string" || nombre.trim().length < 3) {
            errores.nombre = "El nombre debe tener mínimo 3 caracteres";
        }

        // Validar correo
        if (
            typeof correo !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
        ) {
            errores.correo = "Debes ingresar un correo válido";
        }

        // Validar contraseña
        if (typeof password !== "string" || password.length < 6) {
            errores.password = "La contraseña debe tener mínimo 6 caracteres";
        }

        // Devolver errores
        if (Object.keys(errores).length > 0) {
            return res.status(400).json({
                error: "Datos inválidos",
                errores
            });
        }

        // Comprobar correo existente
        const [usuarios] = await db.query(
            "SELECT id FROM usuarios WHERE correo = ?",
            [correo.trim()]
        );

        if (usuarios.length > 0) {
            return res.status(400).json({
                error: "Datos inválidos",
                errores: {
                    correo: "Este correo ya está registrado"
                }
            });
        }

        // Encriptar contraseña
        const contrasenaHash = await bcrypt.hash(password, 10);

        // Insertar usuario en MySQL
        const [resultado] = await db.query(
            `INSERT INTO usuarios (nombre, correo, password)
             VALUES (?, ?, ?)`,
            [nombre.trim(), correo.trim(), contrasenaHash]
        );

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente",
            usuario: {
                id: resultado.insertId,
                nombre: nombre.trim(),
                correo: correo.trim()
            }
        });

    } catch (error) {
        console.error("Error en registro:", error);

        return res.status(500).json({
            error: "Error en el servidor"
        });
    }
});

// POST /auth/login
router.post("/login", async (req, res) => {
    try {
        const { correo, password } = req.body ?? {};

        // Validar campos
        if (
            typeof correo !== "string" ||
            typeof password !== "string" ||
            !correo.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: "Debes ingresar correo y contraseña"
            });
        }

        // Buscar usuario en MySQL
        const [usuarios] = await db.query(
            "SELECT * FROM usuarios WHERE correo = ?",
            [correo.trim()]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        const usuario = usuarios[0];

        // Comparar contraseña
        const contrasenaCorrecta = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!contrasenaCorrecta) {
            return res.status(401).json({
                error: "Credenciales incorrectas"
            });
        }

        // Verificar configuración JWT
        if (!process.env.JWT_SECRET) {
            console.error("Falta configurar JWT_SECRET");
            return res.status(500).json({
                error: "Error en la configuración del servidor"
            });
        }

        // Generar token JWT
        const token = jwt.sign(
            {
                id: usuario.id,
                correo: usuario.correo,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        return res.status(200).json({
            mensaje: "Inicio de sesión correcto",
            token
        });

    } catch (error) {
        console.error("Error en login:", error);

        return res.status(500).json({
            error: "Error en el servidor"
        });
    }
});

export default router;