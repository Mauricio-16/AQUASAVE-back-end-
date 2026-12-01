# AQUASAVE API

API REST (Node.js, Express y MySQL) del proyecto AQUASAVE: gestión de dispositivos que ahorran agua,
con registro e inicio de sesión (bcrypt y JWT).

## Requisitos
- Node.js 20 o superior
- MySQL encendido (puerto 3306)

## Cómo ejecutarla
1. Instala las dependencias: `npm install`
2. Crea la base de datos: ejecuta `aquasave.sql` en MySQL Workbench o en la extensión de MySQL de VS Code.
3. Copia `.env.example` como `.env` y completa `DB_PASSWORD` y `JWT_SECRET`.
4. Inicia el servidor: `npm run dev` (o `npm start`). Queda en `http://localhost:3000`.

## Endpoints

| Método | Ruta | Qué hace | Requiere token | Códigos |
|---|---|---|---|---|
| POST | /auth/registro | Crea un usuario | No | 201, 400 |
| POST | /auth/login | Devuelve el token JWT | No | 200, 400, 401 |
| GET | /dispositivos | Lista los dispositivos | Sí | 200, 401 |
| GET | /dispositivos/:id | Devuelve uno | Sí | 200, 401, 404 |
| POST | /dispositivos | Crea uno | Sí | 201, 400, 401 |
| PUT | /dispositivos/:id | Reemplaza todos sus campos | Sí | 200, 400, 401, 404 |
| PATCH | /dispositivos/:id | Cambia solo algunos campos | Sí | 200, 400, 401, 404 |
| DELETE | /dispositivos/:id | Borra uno | Sí, solo admin | 204, 401, 403, 404 |

El token se envía en el encabezado `Authorization: Bearer <token>`.
Cuando los datos llegan mal, la API responde 400 con un mensaje por campo:
`{ "error": "Datos inválidos", "errores": { "nombre": "...", "zona": "..." } }`

## Roles (reto: el rol sale de la base de datos)
El token guarda el rol, pero el middleware no confía en él: en cada petición consulta la tabla
`usuarios` y usa el rol que tiene en ese momento (`src/middlewares/auth.middleware.js`).
Si le quitan el rol de admin, el cambio se aplica aunque su token no haya vencido.

- Un usuario nuevo se registra con rol `usuario`.
- Solo un `admin` puede borrar dispositivos (si no, responde 403).
- Volver admin: `UPDATE usuarios SET rol = 'admin' WHERE correo = 'tucorreo@ejemplo.com';`
- Quitar el rol: `UPDATE usuarios SET rol = 'usuario' WHERE correo = 'tucorreo@ejemplo.com';`

## Pruebas
La colección de Postman está en `postman/aquasave.postman_collection.json`.
Impórtala y ejecuta primero el login (el token se guarda solo) y luego el resto de peticiones en orden.
Las peticiones de DELETE con 204 requieren un usuario admin.

## Estructura
```
aquasave/
├── package.json
├── .env.example
├── aquasave.sql
├── postman/
│   └── aquasave.postman_collection.json
└── src/
    ├── server.js
    ├── db.js
    ├── routes/
    │   └── auth.routes.js
    └── middlewares/
        └── auth.middleware.js
```