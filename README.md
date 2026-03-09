# SQL Master - Plataforma de Aprendizaje Interactivo

SQL Master es una plataforma web interactiva y gamificada (Single Page Application - SPA) diseñada para aprender y dominar SQL desde cero hasta nivel experto, directamente desde el navegador, sin necesidad de un servidor backend para la ejecución de consultas.

## 🚀 Arquitectura Técnica

- **Frontend Framework:** React 19 + TypeScript.
- **Construcción y PWA:** Vite (compilación ultra rápida) + `vite-plugin-pwa` para funcionamiento sin conexión y persistencia.
- **Motor de Base de Datos Cliente:** `sql.js` (SQLite compilado a WebAssembly). Ejecución 100% en el navegador de manera segura.
- **Editor de Código Interactivo:** Monaco Editor (el motor detrás de VS Code) proporcionando resaltado de sintaxis y autocompletado avanzado.
- **Gestión de Estado:** Zustand con el middleware `persist` (Local Storage) para mantener el progreso del usuario (nivel, experiencia - XP, lecciones completadas, insignias).
- **Estilos y Animaciones:** Tailwind CSS v4 para diseño responsivo (Mobile-first, Dark mode) y Framer Motion para transiciones suaves y didácticas.

## 🎓 Metodología Didáctica

El diseño pedagógico se basa en:
1. **Aprendizaje Basado en Retos:** Cada lección propone un problema práctico con un contexto (ej. un sistema de ventas).
2. **Validación Inteligente Inmediata:** Un motor de IA (vía `validation.ts`) analiza las consultas y su estructura, despojando comentarios y verificando comandos críticos (DML, DDL, TCL) para dar feedback exacto de qué falló.
3. **Gamificación y Recompensas:** Un sistema de progresión que otorga Puntos de Experiencia (XP) e Insignias al completar retos, mostrando avance porcentual general.
4. **Modos de Interacción Dual:**
   - **Modo Aprender:** El usuario es guiado a través de 4 niveles progresivos (Fundamentos, Intermedio, Avanzado, Maestro).
   - **Modo Explorador Libre:** Un entorno sandbox para probar queries al azar, crear tablas y visualizar el diagrama de esquema (`SchemaViewer`) que examina dinámicamente el `sqlite_master`.

## 📦 Niveles de Dificultad

1. **Fundamentos (Nivel 1):** Introducción a BDs, SELECT, WHERE, ORDER BY, LIMIT.
2. **Intermedio (Nivel 2):** Joins (Uniones), Agrupaciones (GROUP BY), y Filtros Posteriores (HAVING).
3. **Avanzado (Nivel 3):** Subconsultas anidadas, Creación de Índices, y Transacciones (BEGIN, COMMIT).
4. **Maestro (Nivel 4):** Modelado complejo, optimización, y mini-proyectos de la vida real (ej. Sistema de Ventas con múltiples joins).

## 🛠 Instalación y Despliegue Local

1. Clona el repositorio.
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo en local:
   ```bash
   npm run dev
   ```
4. Para construir la versión de producción (PWA):
   ```bash
   npm run build
   ```
5. Previsualizar la construcción:
   ```bash
   npm run preview
   ```

> **Nota para PWA:** El proyecto requiere que `sql-wasm.wasm` se sirva correctamente en el directorio `/public`.
