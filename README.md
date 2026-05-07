# VetClinic Pro 🐾

Sistema de Gestión Veterinaria completo, construido con **Node.js**, **React** y **MongoDB**, desplegado con **Docker**.

---

## Descripción Técnica

### Arquitectura

```
┌─────────────────────────────────────────────┐
│                Docker Compose               │
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  React   │  │ Express  │  │ MongoDB  │  │
│  │  nginx   │→ │   API    │→ │   DB     │  │
│  │ :3000    │  │  :5000   │  │ :27017   │  │
│  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────┘
```

### Stack Tecnológico

| Capa       | Tecnología                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router 6, Axios   |
| Estilos    | CSS personalizado (sin frameworks) |
| Calendario | react-big-calendar + date-fns     |
| Backend    | Node.js 20, Express 4             |
| Base Datos | MongoDB 7 (Mongoose ODM)          |
| Auth       | JWT (JSON Web Tokens) + bcryptjs  |
| Contenedor | Docker + Docker Compose           |
| Proxy      | nginx (sirve frontend y proxea API)|

### Estructura del Proyecto

```
Veterinaria/
├── docker-compose.yml         # Orquestación de contenedores
├── backend/
│   ├── Dockerfile
│   ├── server.js              # Entrada + conexión MongoDB + seed admin
│   ├── middleware/auth.js     # Verificación JWT
│   ├── models/                # Esquemas Mongoose
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Consultation.js
│   │   └── Appointment.js
│   └── routes/                # Endpoints REST
│       ├── auth.js            # POST /api/auth/login
│       ├── patients.js        # CRUD /api/patients
│       ├── consultations.js   # CRUD /api/consultations
│       ├── appointments.js    # CRUD /api/appointments
│       └── stats.js           # GET  /api/stats
└── frontend/
    ├── Dockerfile             # Build multi-stage (React → nginx)
    ├── nginx.conf             # SPA routing + proxy /api → backend
    └── src/
        ├── api/axios.js       # Cliente HTTP con interceptors JWT
        ├── context/AuthContext.js
        ├── components/        # Navbar, Modal, StatusBadge, ProtectedRoute
        └── pages/             # Login, Dashboard, Patients, PatientDetail,
                               # PatientForm, ConsultationForm, CalendarPage
```

### API Endpoints

| Método | Ruta                              | Descripción              |
|--------|-----------------------------------|--------------------------|
| POST   | /api/auth/login                   | Autenticación            |
| GET    | /api/patients                     | Listar (filtros opcionales)|
| POST   | /api/patients                     | Crear paciente           |
| GET    | /api/patients/:id                 | Detalle paciente         |
| PUT    | /api/patients/:id                 | Actualizar paciente      |
| PATCH  | /api/patients/:id/status          | Solo actualizar estado   |
| DELETE | /api/patients/:id                 | Eliminar paciente        |
| POST   | /api/patients/:id/vaccines        | Agregar vacuna           |
| DELETE | /api/patients/:id/vaccines/:vid   | Eliminar vacuna          |
| GET    | /api/consultations/patient/:pid   | Consultas del paciente   |
| POST   | /api/consultations                | Crear consulta           |
| DELETE | /api/consultations/:id            | Eliminar consulta        |
| GET    | /api/appointments                 | Todas las citas          |
| POST   | /api/appointments                 | Crear cita               |
| PUT    | /api/appointments/:id             | Actualizar cita          |
| DELETE | /api/appointments/:id             | Eliminar cita            |
| GET    | /api/stats                        | Estadísticas dashboard   |

---

## Guía de Usuario

### Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo

### Inicio rápido

```bash
# 1. Clona o descarga el proyecto y entra al directorio
cd Veterinaria

# 2. Construye y levanta todos los contenedores
docker-compose up --build

# 3. Espera ~2 minutos la primera vez (instala dependencias y compila React)
# Verás el mensaje: ✓ Servidor en puerto 5000

# 4. Abre el navegador en:
#    http://localhost:3000
```

### Credenciales de acceso

> El usuario admin se crea automáticamente al iniciar el sistema.

| Campo      | Valor            |
|------------|------------------|
| Usuario    | `admin`          |
| Contraseña | `veterinaria2024`|

### Módulos del sistema

#### 📊 Dashboard
Vista general con:
- **Tarjetas de estadísticas**: Total de pacientes, estables, enfermos, graves, en tratamiento y citas del día.
- **Consultas recientes**: Últimas 5 consultas con enlace rápido al paciente.
- **Acciones rápidas**: Registrar paciente, buscar o ver agenda.

#### 🐕 Pacientes
- **Vista cuadrícula o lista** (toggleable)
- **Búsqueda en tiempo real** por nombre, raza o dueño
- **Filtros por estado**: Todos / Estable / Enfermo / Grave / En tratamiento / Fallecido
- **Registrar nuevo paciente** con todos los datos clínicos y del dueño
- **Eliminar paciente** con confirmación

#### 📋 Ficha del Paciente (4 pestañas)
1. **Información**: Datos del dueño, datos médicos (microchip, alergias, tipo de sangre, esterilizado)
2. **Consultas**: Historial completo con signos vitales, diagnóstico, medicamentos y fecha de seguimiento
3. **Vacunas**: Registro de vacunación con fechas de aplicación, próxima dosis y lote. Alerta visual si está vencida.
4. **Citas**: Lista de citas programadas para el paciente

**Cambio rápido de estado**: Selector en la cabecera de la ficha para cambiar el estado clínico.

#### 🩺 Nueva Consulta
Formulario completo tipo historia clínica veterinaria:
- Fecha y veterinario responsable
- Motivo de consulta y síntomas
- **Signos vitales**: Peso, temperatura, frecuencia cardíaca, frecuencia respiratoria
- Diagnóstico y plan de tratamiento
- **Lista dinámica de medicamentos**: Nombre, dosis, frecuencia y duración
- Observaciones y fecha de seguimiento

#### 📅 Calendario
- Vista mensual/semanal/diaria/agenda
- **Crear cita**: Haz clic en cualquier día o en el botón "+ Nueva Cita"
- **Ver detalle**: Clic en cualquier cita del calendario
- **Gestionar estado**: Marcar como Completada o Cancelar desde el detalle
- Código de color: 🔵 Programada · 🟢 Completada · 🔴 Cancelada

### Detener el sistema

```bash
# Para los contenedores (datos se conservan en volumen Docker)
docker-compose down

# Para borrar también los datos de la base de datos
docker-compose down -v
```

---

## Datos que persisten

Los datos de MongoDB se guardan en el volumen Docker `mongo_data`. Al hacer `docker-compose down` (sin `-v`) los datos se conservan entre reinicios.

---

## Desarrollo local (sin Docker)

```bash
# Terminal 1 - Base de datos
# Requiere MongoDB instalado localmente en localhost:27017

# Terminal 2 - Backend
cd backend
npm install
node server.js

# Terminal 3 - Frontend
cd frontend
npm install
npm start
# Acceder en http://localhost:3000
```
