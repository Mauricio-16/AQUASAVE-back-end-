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
| POST | /auth/registro | Crea un usuario | No | 201, 400, 409 |
| POST | /auth/login | Devuelve el token JWT | No | 200, 400, 401 |
| GET | /dispositivos | Lista los dispositivos | No | 200 |
| GET | /dispositivos/:id | Devuelve uno | No | 200, 404 |
| POST | /dispositivos | Crea uno | Sí | 201, 400, 401 |
| PUT | /dispositivos/:id | Reemplaza todos sus campos | Sí | 200, 400, 401, 404 |
| PATCH | /dispositivos/:id | Cambia solo algunos campos | Sí | 200, 400, 401, 404 |
| DELETE | /dispositivos/:id | Borra uno | Sí | 204, 401, 404 |

El token se envía en el encabezado `Authorization: Bearer <token>`.
Cuando los datos llegan mal, la API responde 400 con un mensaje por campo:
`{ "error": "Datos inválidos", "errores": { "nombre": "...", "zona": "..." } }`

## Pruebas
La colección de Postman está en `postman/AQUASAVE_API.postman_collection.json`.
Impórtala y ejecuta las peticiones en orden.

## Estructura
```
aquasave/
├── package.json
├── .env.example
├── aquasave.sql
├── postman/
└── src/
    ├── server.js
    ├── db.js
    ├── validaciones.js
    ├── routes/
    │   ├── auth.routes.js
    │   └── dispositivos.routes.js
    └── middlewares/
        └── auth.middleware.js
```