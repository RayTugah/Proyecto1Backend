# Proyecto 1 - Backend

## Descripción

API REST desarrollada con Node.js, Express, MongoDB Atlas y Cloudinary.

El proyecto permite gestionar usuarios, autenticación, roles, subida de imágenes y una colección de videojuegos. Los usuarios pueden añadir videojuegos a su lista de favoritos, evitando duplicados y manteniendo los datos anteriores.

---

## Tecnologías utilizadas

- Node.js
- pnpm
- Express
- MongoDB Atlas
- Mongoose
- JWT
- Bcrypt
- Cloudinary
- Multer
- Dotenv
- Cors
- Nodemon

---

## Instalación

Para instalar las dependencias del proyecto:

```bash
pnpm install
```

---

## Variables de entorno

El proyecto utiliza un archivo `.env` en la raíz.

```env
PORT=3000
DB_URL=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Por indicación del proyecto escolar, el archivo `.env` se incluye en el repositorio para facilitar la corrección.

---

## Ejecutar el proyecto en desarrollo

```bash
pnpm run dev
```

---

## Ejecutar el proyecto en producción

```bash
pnpm start
```

---

## Ejecutar la semilla

```bash
pnpm run seed
```

La semilla elimina los videojuegos anteriores e inserta un listado inicial de videojuegos.

---

## Estructura del proyecto

```txt
src/
├── api/
│   ├── controllers/
│   │   ├── game.controller.js
│   │   └── user.controller.js
│   ├── models/
│   │   ├── game.model.js
│   │   └── user.model.js
│   └── routes/
│       ├── game.routes.js
│       └── user.routes.js
├── config/
│   ├── cloudinary.js
│   └── db.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   └── upload.middleware.js
└── seeds/
    └── game.seed.js
```

---

## Modelos

### User

El modelo de usuario incluye los siguientes campos:

- `name`: nombre del usuario.
- `email`: correo electrónico único.
- `password`: contraseña encriptada con bcrypt.
- `role`: rol del usuario, puede ser `user` o `admin`.
- `image`: URL de la imagen subida a Cloudinary.
- `imagePublicId`: identificador público de la imagen en Cloudinary.
- `favoriteGames`: array de referencias al modelo `Game`.

Los usuarios nuevos se crean siempre con el rol `user`.

El primer usuario administrador se crea manualmente desde MongoDB Atlas, modificando el campo `role` de `user` a `admin`.

---

### Game

El modelo de videojuego incluye los siguientes campos:

- `title`: título del videojuego.
- `genre`: género.
- `platform`: plataforma.
- `year`: año de lanzamiento.
- `description`: descripción del videojuego.

---

## Roles y permisos

### Usuario normal: `user`

Puede:

- Registrarse.
- Iniciar sesión.
- Ver su perfil.
- Añadir videojuegos a favoritos.
- Eliminar su propia cuenta.

No puede:

- Cambiar su propio rol.
- Cambiar el rol de otros usuarios.
- Eliminar cuentas de otros usuarios.
- Crear videojuegos.
- Editar videojuegos.
- Eliminar videojuegos.
- Ver todos los usuarios.

---

### Administrador: `admin`

Puede:

- Ver todos los usuarios.
- Cambiar el rol de otros usuarios.
- Eliminar cualquier usuario.
- Crear videojuegos.
- Editar videojuegos.
- Eliminar videojuegos.
- Añadir videojuegos a favoritos.
- Ver su perfil.

---

## Autenticación

La autenticación se realiza mediante JWT.

Las rutas privadas requieren enviar el token en la cabecera:

```txt
Authorization: Bearer TOKEN
```

El token se obtiene al iniciar sesión correctamente.

---

## Subida y borrado de imágenes

La imagen del usuario se sube a Cloudinary durante el registro.

En MongoDB se guardan dos datos relacionados con la imagen:

- `image`: URL pública de la imagen.
- `imagePublicId`: identificador público necesario para eliminar la imagen.

Cuando se elimina un usuario, también se elimina su imagen de Cloudinary utilizando el campo `imagePublicId`.

---

## Endpoints de usuarios

| Método | Ruta                           | Descripción                  | Permisos                    |
| ------ | ------------------------------ | ---------------------------- | --------------------------- |
| POST   | `/api/users/register`          | Registrar usuario con imagen | Público                     |
| POST   | `/api/users/login`             | Iniciar sesión               | Público                     |
| GET    | `/api/users/profile`           | Ver perfil propio            | Usuario autenticado         |
| GET    | `/api/users`                   | Ver todos los usuarios       | Admin                       |
| PUT    | `/api/users/:id/role`          | Cambiar rol de usuario       | Admin                       |
| PUT    | `/api/users/favorites/:gameId` | Añadir videojuego favorito   | Usuario autenticado         |
| DELETE | `/api/users/:id`               | Eliminar usuario             | Usuario propietario o admin |

---

## Endpoints de videojuegos

| Método | Ruta             | Descripción               | Permisos |
| ------ | ---------------- | ------------------------- | -------- |
| GET    | `/api/games`     | Ver todos los videojuegos | Público  |
| GET    | `/api/games/:id` | Ver videojuego por ID     | Público  |
| POST   | `/api/games`     | Crear videojuego          | Admin    |
| PUT    | `/api/games/:id` | Actualizar videojuego     | Admin    |
| DELETE | `/api/games/:id` | Eliminar videojuego       | Admin    |

---

## Ejemplos de uso

### Registrar usuario

```txt
POST /api/users/register
```

Body tipo `form-data`:

```txt
name: Mario
email: mario@email.com
password: 123456
image: archivo de imagen
```

El campo `image` debe enviarse como archivo.

---

### Login

```txt
POST /api/users/login
```

Body tipo JSON:

```json
{
  "email": "mario@email.com",
  "password": "123456"
}
```

Respuesta esperada:

```json
{
  "message": "Login correcto",
  "token": "TOKEN_JWT",
  "user": {
    "_id": "ID_DEL_USUARIO",
    "name": "Mario",
    "email": "mario@email.com",
    "role": "user"
  }
}
```

---

### Ver perfil

```txt
GET /api/users/profile
```

Requiere token:

```txt
Authorization: Bearer TOKEN
```

---

### Cambiar rol de usuario

```txt
PUT /api/users/:id/role
```

Requiere token de administrador.

Body tipo JSON:

```json
{
  "role": "admin"
}
```

También se puede volver a cambiar a usuario normal:

```json
{
  "role": "user"
}
```

---

### Añadir videojuego favorito

```txt
PUT /api/users/favorites/:gameId
```

Requiere token de usuario autenticado.

El sistema comprueba si el videojuego ya existe en favoritos. Si ya existe, no lo duplica.

---

### Crear videojuego

```txt
POST /api/games
```

Requiere token de administrador.

Body tipo JSON:

```json
{
  "title": "Minecraft",
  "genre": "Sandbox",
  "platform": "Multiplataforma",
  "year": 2011,
  "description": "Juego de construcción, exploración y supervivencia."
}
```

---

## Comprobaciones realizadas

Durante el desarrollo se han comprobado las siguientes funcionalidades:

- Servidor Express funcionando.
- Conexión correcta con MongoDB Atlas.
- CRUD de videojuegos funcionando.
- Registro de usuario con imagen.
- Subida de imagen a Cloudinary.
- Contraseña encriptada con bcrypt.
- Login con JWT.
- Ruta de perfil protegida.
- Primer admin creado manualmente desde MongoDB Atlas.
- Admin puede ver todos los usuarios.
- Admin puede cambiar roles.
- User no puede cambiar roles.
- User no puede borrar cuentas ajenas.
- User puede borrar su propia cuenta.
- Admin puede borrar cualquier cuenta.
- Al borrar usuario se elimina su imagen de Cloudinary.
- Usuario puede añadir videojuegos favoritos.
- No se permiten favoritos duplicados.
- Al añadir favoritos no se sobrescriben los anteriores.
- CRUD de videojuegos protegido para admin.
- Seed de videojuegos funcionando.

---

## Autor

Mario Hernández Moreno
