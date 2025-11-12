# FixItNow - Marketplace de Servicios

<div align="center">

Una plataforma full-stack moderna que conecta proveedores de servicios con clientes, permitiendo solicitudes, chat en tiempo real (simulado con polling), sistema de reviews y gestión completa de servicios.

**[Demo Frontend](#frontend) • [Demo Backend](#backend) • [Documentación](#api-endpoints)**

</div>

---

## 📋 Tabla de Contenidos

- [Stack Tecnológico](#-stack-tecnológico)
- [Características Principales](#-características-principales)
- [Inicio Rápido con Docker](#-inicio-rápido-con-docker)
- [Desarrollo Local](#-desarrollo-local)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Variables de Entorno](#-variables-de-entorno)
- [Troubleshooting](#-troubleshooting)

---

## 🚀 Stack Tecnológico

### Backend
- **NestJS 10** - Framework progresivo de Node.js
- **PostgreSQL 16** - Base de datos relacional
- **Prisma 6** - ORM moderno con migraciones tipo-seguras
- **JWT** - Autenticación segura con tokens
- **bcrypt** - Hash de contraseñas
- **TypeScript** - Tipado estático

### Frontend
- **Next.js 16** - Framework de React con App Router
- **React 19** - Biblioteca UI
- **TypeScript** - Tipado estático completo
- **Tailwind CSS 4** - Framework CSS utility-first
- **shadcn/ui** - Componentes UI accesibles (Radix UI)
- **Framer Motion 12** - Animaciones fluidas y profesionales
- **React Hook Form** - Gestión de formularios
- **Zod** - Validación de esquemas TypeScript-first

### DevOps
- **Docker** - Contenerización
- **Docker Compose** - Orquestación multi-servicio
- **Multi-stage builds** - Builds optimizados

---

## ✨ Características Principales

### 🏪 Para Proveedores
- ✅ Publicar y gestionar servicios con detalles completos
- ✅ Galería de imágenes para cada servicio
- ✅ Sistema de tags para categorización
- ✅ Configuración de zonas de cobertura (ciudad + radio)
- ✅ Tipos de precio: fijo, por hora, o a cotizar
- ✅ Recibir y gestionar solicitudes de clientes
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Sistema de chat para comunicación con clientes
- ✅ Perfil público con calificaciones y reviews

### 👤 Para Clientes
- ✅ Búsqueda avanzada (texto, ciudad, tags)
- ✅ Ver servicios con galería de imágenes
- ✅ Sistema de reviews y calificaciones
- ✅ Solicitar servicios con descripción y fecha
- ✅ Chat privado con proveedores
- ✅ Seguimiento de estado de solicitudes
- ✅ Dashboard personalizado
- ✅ Perfil editable con avatar y bio

### 🎨 Sistema de Diseño Moderno
- 🌗 Dark mode ready (HSL color system)
- 📱 Responsive design completo
- ✨ Animaciones con stagger effects
- 🎯 Skeleton loaders para mejor UX
- 🔄 Estados vacíos (empty states) contextuales
- ⚡ Debouncing en búsquedas
- 🎭 Componentes reutilizables con variants

---

## 🐳 Inicio Rápido con Docker

**Requisitos previos:**
- Docker Desktop instalado ([Descargar aquí](https://www.docker.com/products/docker-desktop))
- Docker Compose incluido con Docker Desktop

### Paso 1: Clonar el repositorio

```bash
git clone <tu-repositorio>
cd "Sistemas Distribuidos"
```

### Paso 2: Configurar variables de entorno (Opcional)

El proyecto ya incluye valores por defecto en `docker-compose.yml`. Si deseas personalizarlos:

**Backend (.env):**
```bash
cd backend
cp .env.example .env
# Edita .env si necesitas cambiar DATABASE_URL, JWT_SECRET, etc.
cd ..
```

**Frontend (.env.local):**
```bash
cd frontend
cp .env.local.example .env.local
# Edita .env.local si necesitas cambiar NEXT_PUBLIC_API_URL
cd ..
```

> **Nota:** Para desarrollo con Docker, no es necesario crear estos archivos. El `docker-compose.yml` ya tiene las configuraciones correctas.

### Paso 3: Levantar todos los servicios

```bash
# Construir y levantar todos los servicios
docker-compose up -d --build
```

Esto levantará:
- **PostgreSQL** en `localhost:5432`
- **Backend API** en `localhost:3000`
- **Frontend** en `localhost:3001`

### Paso 4: Ver logs (opcional)

```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Paso 5: Acceder a la aplicación

🎉 **¡Listo!** Abre tu navegador en:

- **Frontend:** http://localhost:3001
- **Backend API:** http://localhost:3000
- **API Docs (Swagger):** http://localhost:3000/api (si está habilitado)

### Comandos útiles de Docker

```bash
# Ver estado de los contenedores
docker-compose ps

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (resetear BD)
docker-compose down -v

# Reconstruir un servicio específico
docker-compose up -d --build backend

# Acceder a shell de un contenedor
docker-compose exec backend sh
docker-compose exec frontend sh
docker-compose exec postgres psql -U postgres -d appdb

# Ver logs en tiempo real
docker-compose logs -f --tail=100
```

---

## 💻 Desarrollo Local

Si prefieres desarrollo sin Docker:

### Backend

```bash
cd backend

# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Edita .env con tus configuraciones (asegúrate de tener PostgreSQL corriendo)

# 3. Levantar PostgreSQL (si no lo tienes)
docker run --name postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=appdb -p 5432:5432 -d postgres:16-alpine

# 4. Generar cliente Prisma
npx prisma generate

# 5. Ejecutar migraciones
npx prisma migrate dev --name init

# 6. Iniciar servidor de desarrollo
npm run start:dev
```

**Backend:** http://localhost:3000

### Frontend

```bash
cd frontend

# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.local.example .env.local

# 3. Iniciar servidor de desarrollo
npm run dev
```

**Frontend:** http://localhost:3001

---

## 📁 Estructura del Proyecto

```
.
├── backend/                      # API NestJS
│   ├── src/
│   │   ├── auth/                 # Módulo de autenticación JWT
│   │   ├── services/             # CRUD de servicios
│   │   ├── service-requests/     # Sistema de solicitudes
│   │   ├── messages/             # Chat/mensajería
│   │   ├── reviews/              # Sistema de calificaciones
│   │   ├── prisma.service.ts     # Cliente Prisma
│   │   └── main.ts               # Bootstrap
│   ├── prisma/
│   │   └── schema.prisma         # Modelos de base de datos
│   ├── Dockerfile                # Multi-stage Docker build
│   ├── .env.example
│   └── package.json
│
├── frontend/                     # App Next.js
│   ├── app/
│   │   ├── (auth)/              # Rutas de autenticación
│   │   ├── dashboard/           # Dashboard con stats
│   │   ├── services/            # Búsqueda y detalle de servicios
│   │   ├── my-services/         # Gestión de servicios (proveedor)
│   │   ├── requests/            # Solicitudes enviadas
│   │   ├── received-requests/   # Solicitudes recibidas (proveedor)
│   │   ├── messages/            # Sistema de chat
│   │   ├── profile/             # Perfil de usuario
│   │   ├── layout.tsx           # Layout principal con Navbar/Footer
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   ├── ui/                  # Componentes UI (shadcn/ui)
│   │   ├── layout/              # Navbar, Footer
│   │   ├── ServiceCard.tsx      # Card de servicio
│   │   └── EmptyState.tsx       # Estados vacíos
│   ├── contexts/
│   │   └── AuthContext.tsx      # Context de autenticación
│   ├── lib/
│   │   ├── api.ts               # Cliente API tipado
│   │   ├── utils.ts             # Utilidades (cn, formatters)
│   │   └── animations.ts        # Variants de Framer Motion
│   ├── hooks/
│   │   ├── useDebounce.ts       # Hook de debouncing
│   │   ├── usePolling.ts        # Hook de polling
│   │   └── use-toast.ts         # Hook de toasts
│   ├── types/
│   │   └── index.ts             # Tipos TypeScript compartidos
│   ├── Dockerfile               # Multi-stage Docker build
│   ├── .env.local.example
│   └── package.json
│
├── docker-compose.yml           # Orquestación de servicios
└── README.md
```

---

## 🔌 API Endpoints

### Autenticación

#### `POST /auth/register`
Registrar nuevo usuario
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Juan Pérez",
  "phone": "+54911234567",
  "isProvider": true,
  "isClient": true
}
```

#### `POST /auth/login`
Iniciar sesión
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "Juan Pérez",
    "isProvider": true,
    "isClient": true
  }
}
```

#### `GET /auth/profile`
Obtener perfil del usuario autenticado (requiere Bearer token)

#### `PATCH /auth/profile`
Actualizar perfil del usuario autenticado
```json
{
  "name": "Juan Pérez",
  "phone": "+54911234567",
  "bio": "Plomero profesional con 10 años de experiencia",
  "avatar": "https://example.com/avatar.jpg"
}
```

---

### Servicios

#### `POST /services`
Crear servicio (requiere autenticación como proveedor)
```json
{
  "title": "Plomería a domicilio",
  "description": "Servicio de plomería profesional...",
  "pricingType": "HOURLY",
  "basePrice": 1500,
  "tags": ["plomeria", "emergencias", "certificado"],
  "areas": [
    {
      "city": "Buenos Aires",
      "state": "CABA",
      "country": "Argentina",
      "radius": 15
    }
  ],
  "images": [
    { "url": "https://example.com/image1.jpg", "order": 0 },
    { "url": "https://example.com/image2.jpg", "order": 1 }
  ]
}
```

#### `GET /services`
Listar servicios con filtros opcionales
```
GET /services?search=plomeria&city=Buenos Aires&tags=emergencias&page=1&limit=10
```

#### `GET /services/my-services`
Obtener servicios del proveedor autenticado

#### `GET /services/:id`
Obtener detalle de servicio (incluye reviews y rating promedio)

#### `PATCH /services/:id`
Actualizar servicio (solo propietario)

#### `DELETE /services/:id`
Eliminar servicio (solo propietario)

---

### Solicitudes de Servicio

#### `POST /service-requests`
Crear solicitud de servicio (cliente)
```json
{
  "serviceId": 1,
  "description": "Necesito reparar una fuga urgente en la cocina",
  "scheduledAt": "2024-03-20T14:00:00Z"
}
```

#### `GET /service-requests/my-requests`
Obtener solicitudes enviadas (cliente)

#### `GET /service-requests/received-requests`
Obtener solicitudes recibidas (proveedor)

#### `GET /service-requests/:id`
Obtener detalle de solicitud

#### `PATCH /service-requests/:id/status`
Cambiar estado de solicitud (proveedor)
```json
{
  "status": "ACCEPTED"
}
```

**Flujo de estados:**
```
PENDING → ACCEPTED/REJECTED (proveedor)
ACCEPTED → IN_PROGRESS (proveedor)
IN_PROGRESS → COMPLETED (proveedor)
```

#### `PATCH /service-requests/:id/cancel`
Cancelar solicitud (cliente)

---

### Mensajería / Chat

#### `POST /messages/conversations`
Crear o abrir conversación con otro usuario
```json
{
  "otherUserId": 5
}
```

#### `GET /messages/conversations`
Listar conversaciones del usuario (incluye último mensaje y contador de no leídos)

#### `GET /messages/conversations/:id/messages`
Obtener mensajes de una conversación

#### `POST /messages`
Enviar mensaje
```json
{
  "conversationId": 1,
  "content": "Hola, ¿estás disponible mañana por la tarde?"
}
```

#### `PATCH /messages/conversations/:id/read`
Marcar mensajes de conversación como leídos

---

### Reviews

#### `POST /reviews`
Crear review (solo después de completar servicio)
```json
{
  "serviceRequestId": 10,
  "rating": 5,
  "comment": "Excelente servicio, muy profesional y puntual"
}
```

#### `GET /reviews/service/:serviceId`
Obtener reviews de un servicio específico

#### `GET /reviews/user/:userId`
Obtener reviews de un usuario (proveedor)
```json
{
  "reviews": [...],
  "avgRating": 4.7,
  "totalReviews": 23
}
```

#### `DELETE /reviews/:id`
Eliminar review (solo autor)

---

## ⚙️ Variables de Entorno

### Backend (`backend/.env`)

```env
# Database Connection
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/appdb?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
JWT_EXPIRATION="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"
```

> **Producción:** Asegúrate de cambiar `JWT_SECRET` a un valor único y seguro de al menos 32 caracteres.

### Frontend (`frontend/.env.local`)

```env
# API URL - debe apuntar al backend
NEXT_PUBLIC_API_URL=http://localhost:3000
```

> **Producción:** Cambia a tu dominio de producción (ej: `https://api.fixitnow.com`)

---

## 🗄️ Base de Datos

### Prisma Studio (GUI para BD)

```bash
cd backend
npx prisma studio
```

Abre en: http://localhost:5555

### Gestión de Migraciones

```bash
cd backend

# Crear nueva migración
npx prisma migrate dev --name nombre_descriptivo

# Aplicar migraciones en producción
npx prisma migrate deploy

# Resetear base de datos (solo desarrollo)
npx prisma migrate reset

# Regenerar cliente Prisma
npx prisma generate
```

### Modelos Principales

- **User** - Usuarios (pueden ser proveedores, clientes, o ambos)
- **Service** - Servicios ofrecidos por proveedores
- **ServiceTag** - Tags para categorización
- **ServiceImage** - Galería de imágenes
- **ServiceArea** - Zonas de cobertura
- **ServiceRequest** - Solicitudes de clientes
- **Conversation** - Conversaciones de chat
- **Message** - Mensajes individuales
- **Review** - Calificaciones y comentarios

---

## 🎯 Flujo de Usuario Típico

### 🔧 Proveedor de Servicios

1. **Registro** como proveedor
2. **Crear servicios** con:
   - Título y descripción detallada
   - Tipo de precio (fijo/hora/cotizar)
   - Galería de imágenes
   - Tags de categorización
   - Zona de cobertura
3. **Recibir solicitudes** de clientes
4. **Aceptar/rechazar** solicitudes
5. **Gestionar estados**: En progreso → Completado
6. **Chatear** con clientes
7. **Recibir reviews** y calificaciones

### 👥 Cliente

1. **Registro** como cliente
2. **Buscar servicios** por:
   - Texto (título/descripción)
   - Ciudad
   - Tags/categorías
3. **Ver perfiles** de proveedores con reviews
4. **Solicitar servicio** con descripción y fecha
5. **Chatear** con proveedor
6. **Seguir estado** de solicitud
7. **Dejar review** tras completar servicio

---

## 🛠️ Troubleshooting

### ❌ Error de conexión a base de datos

```bash
# Verificar que PostgreSQL está corriendo
docker-compose ps

# Ver logs de PostgreSQL
docker-compose logs postgres

# Verificar que DATABASE_URL es correcto
cat backend/.env

# Reiniciar servicio de PostgreSQL
docker-compose restart postgres
```

### 🔒 Puerto ya en uso

```bash
# Encontrar proceso en puerto 3000
lsof -ti:3000

# Matar proceso
kill -9 $(lsof -ti:3000)

# O cambiar puerto en docker-compose.yml
```

### 🔄 Prisma Client desactualizado

```bash
cd backend
npx prisma generate
docker-compose restart backend
```

### 🐛 Frontend no conecta con Backend

1. Verificar que `NEXT_PUBLIC_API_URL` en `.env.local` apunta a `http://localhost:3000`
2. Verificar que el backend está corriendo: `docker-compose ps`
3. Verificar CORS en backend (debe permitir `localhost:3001`)
4. Ver logs del backend: `docker-compose logs -f backend`

### 📦 Dependencias desactualizadas después de pull

```bash
# Reconstruir con cache limpio
docker-compose build --no-cache

# O eliminar imágenes y reconstruir
docker-compose down
docker system prune -a
docker-compose up -d --build
```

### 🔐 Error "Invalid token" o "Unauthorized"

1. El token expira en 7 días por defecto
2. Cerrar sesión y volver a iniciar
3. Verificar que `JWT_SECRET` es el mismo en backend

---

## 🚀 Despliegue en Producción

### Checklist de Seguridad

- [ ] Cambiar `JWT_SECRET` a valor único y seguro (min. 32 caracteres)
- [ ] Usar contraseñas fuertes para PostgreSQL
- [ ] Configurar CORS apropiadamente (solo dominios permitidos)
- [ ] Usar HTTPS en frontend y backend
- [ ] Implementar rate limiting en API
- [ ] Configurar variables de entorno seguras
- [ ] Implementar backups automáticos de BD
- [ ] Revisar y actualizar dependencias
- [ ] Habilitar logs y monitoreo
- [ ] Configurar firewall y restricciones de red

### Variables de Producción

```env
# Backend
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=<32+ caracteres aleatorios>

# Frontend
NEXT_PUBLIC_API_URL=https://api.tudominio.com
```

---

## 📚 Tecnologías y Recursos

### Backend
- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Frontend
- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)

### DevOps
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

---

## 📝 Licencia

MIT

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

<div align="center">

**FixItNow** - Conectando proveedores y clientes de servicios

Desarrollado con ❤️ usando NestJS, Next.js, PostgreSQL y Docker

</div>
