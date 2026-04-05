# Backend API - Arquitectura Tradicional (Node.js + Express + MongoDB)

## 📌 Descripción

Este proyecto es un backend desarrollado con **Node.js**, siguiendo principios de **arquitectura modular básica, escalabilidad y buenas prácticas de ingeniería de software**.

El sistema está diseñado para ser una base sólida en entornos reales de producción, incorporando:

- Autenticación basada en JWT (Access + Refresh Tokens)
- Separación clara de responsabilidades (Controller, Service, Routes)
- Manejo centralizado de errores
- Configuración segura mediante variables de entorno
- Estructura preparada para escalabilidad

---

## 🧠 Arquitectura del Proyecto

El proyecto sigue una **arquitectura modular desacoplada**:

```
src/
  |
  ├── config/            # Configuración global (env, DB, logger)
  |── models/            # configuración del modelo BD
  ├── middlewares/       # Middlewares reutilizables
  ├── routes/            # Router principal
  ├── services/          # Lógica de negocio
  ├── controllers/       # Manejo de requests/responses
  ├── utils/             # Utilidades (errores, helpers)
  └── app.js
  |
  |__server.js # Punto de entrad
  |
   ── READM.md
  |
   ── .env       # Variables sensibles (NO versionado)
  |
   ── .env.example             # Plantilla de configuración
```

---

## ⚙️ Tecnologías Utilizadas

- Node.js
- Express.js
- MongoDB
- JWT (JSON Web Tokens)
- bcryptjs
- dotenv

---

## 🔐 Autenticación

El sistema implementa un flujo moderno de autenticación:

- **Access Token** (corta duración)
- **Refresh Token** (larga duración)

### Flujo:

1. Usuario inicia sesión
2. Se generan tokens
3. El access token se usa en cada request
4. El refresh token permite renovar sesión

---

## 🌍 Variables de Entorno

El proyecto utiliza variables de entorno para manejar configuración sensible.

Ejemplo:

```
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017
DB_NAME=library_db

JWT_ACCESS_SECRET=your_super_secure_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES_IN=7d
```

📌 Usa el archivo `.env.example` como referencia.

---

## 📦 Instalación

```bash
# Clonar repositorio
git clone <tu-repo>

# Entrar al proyecto
cd <nombre-proyecto>

# Instalar dependencias
npm install
```

---

## ▶️ Ejecución del Proyecto

```bash
# Desarrollo (recomendado)
npm run dev

# Producción
npm start
```

---

## 🧪 Endpoints Principales

### 🔐 Auth

| Método | Endpoint      | Descripción    |
| ------ | ------------- | -------------- |
| POST   | /auth/login   | Iniciar sesión |
| POST   | /auth/refresh | Renovar token  |
| POST   | /auth/logout  | Cerrar sesión  |

---

## 🛡️ Seguridad

- Uso de JWT con secretos robustos
- Separación de Access y Refresh Tokens
- Validación de credenciales cifradas
- Exclusión de archivos sensibles mediante `.gitignore`

---

## 🧩 Buenas Prácticas Implementadas

- ✔ Arquitectura modular
- ✔ Separación de responsabilidades
- ✔ Manejo de errores centralizado
- ✔ Uso de variables de entorno
- ✔ Código escalable y mantenible

---

## Escalabilidad (Roadmap)

- Implementación de roles (RBAC)
- Refresh tokens persistentes en DB
- Logging avanzado

---

## Autor

**Alvenis Becerra**  
Ingeniero de Sistemas Full Stack  
Especializado en Backend (Node.js, APIs REST, Arquitectura Escalable)

---
