# SQL Master Learning Platform

**SQL Master** es una plataforma educativa interactiva diseñada para aprender SQL desde el nivel de principiante absoluto hasta maestro. Es una Progressive Web App (PWA) moderna, gamificada y altamente práctica que se ejecuta completamente en el navegador.

## 🏗️ Arquitectura Técnica

La plataforma es una Single Page Application (SPA) sin dependencia de un backend, lo que garantiza una ejecución rápida y una experiencia sin fricciones para el usuario.

*   **Frontend Framework:** React 19 + TypeScript.
*   **Build Tool:** Vite, optimizado para un entorno de desarrollo rápido y la generación de un bundle eficiente.
*   **Motor SQL en el Cliente:** `sql.js` (SQLite compilado a WebAssembly). Cada sesión inicializa una base de datos en memoria (`sqlite_master`) que evalúa las consultas del usuario al instante.
*   **Editor de Código:** Monaco Editor (`@monaco-editor/react`) con autocompletado y resaltado de sintaxis SQL.
*   **Gestión de Estado y Gamificación:** Zustand con `persist` (LocalStorage). Guarda el progreso del usuario (XP, niveles desbloqueados, lecciones completadas) de forma local.
*   **Estilos y UI:** Tailwind CSS v4 para un diseño "mobile-first" y modo oscuro nativo, complementado con `framer-motion` para transiciones y animaciones suaves.
*   **PWA:** Utiliza `vite-plugin-pwa` para ofrecer características de instalación, funcionamiento offline parcial y configuración de manifiesto.

## 🎓 Estructura Pedagógica (Niveles)

1.  **🟢 Fundamentos (Nivel 1):** SELECT, WHERE, ORDER BY, LIMIT.
2.  **🔵 Intermedio (Nivel 2):** JOIN, GROUP BY, HAVING, Subconsultas.
3.  **🟡 Avanzado (Nivel 3):** Vistas (VIEW), CASE WHEN, Optimización con EXPLAIN QUERY PLAN.
4.  **🔴 Maestro (Nivel 4 - Mini-proyectos):** Casos prácticos de negocio (Sistemas de Ventas, Académico).

## 🧩 Funcionalidades Principales

*   **Modo Aprendizaje:** Evaluaciones guiadas en tiempo real. Un "Tutor de Inteligencia" (validación heurística) detecta si faltan cláusulas clave (ej. `GROUP BY`, `ORDER BY`) antes de comparar los resultados con la solución esperada, brindando feedback descriptivo si hay discrepancias de datos o columnas.
*   **Explorador Libre:** Un modo sandbox donde los usuarios pueden crear sus propias tablas (`CREATE TABLE`), insertar datos (`INSERT`) y probar cualquier consulta sin restricciones. Incluye un visualizador del esquema en tiempo real (consultando `sqlite_master` y `PRAGMA table_info`).
*   **Sistema de Progresión:** Barra de experiencia (XP), niveles que se desbloquean dinámicamente según el puntaje acumulado y un panel dividido (teoría vs práctica).

## 🚀 Instrucciones de Despliegue

### Entorno de Desarrollo Local

1.  Instala las dependencias:
    ```bash
    npm install
    ```
2.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```
3.  Abre tu navegador en `http://localhost:5173`.

### Construcción para Producción

1.  Genera los artefactos de producción:
    ```bash
    npm run build
    ```
    *Este comando compilará el TypeScript y empaquetará la aplicación en el directorio `dist/`. Vite y el plugin PWA generarán automáticamente los Service Workers y el WebAssembly de `sql.js`.*
2.  Para previsualizar la compilación de producción localmente:
    ```bash
    npm run preview
    ```

### Despliegue (Hosting)

El directorio `dist` generado es completamente estático. Puede ser alojado en cualquier plataforma de hosting de sitios estáticos:
*   **Vercel:** Simplemente conecta el repositorio o arrastra la carpeta `dist`.
*   **Netlify:** Despliega especificando `dist` como el directorio de publicación.
*   **GitHub Pages:** Configura las actions de Vite para publicar en `gh-pages`. (Asegúrate de configurar `base` en `vite.config.ts` si no se aloja en el dominio raíz).
