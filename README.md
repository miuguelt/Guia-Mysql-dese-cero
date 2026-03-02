# SQL Master Academy

Plataforma educativa interactiva para aprender SQL desde nivel principiante hasta maestro. Construida como una **SPA (Single Page Application)** moderna, gamificada y totalmente ejecutada en el navegador (client-side) utilizando **WebAssembly**.

## 🚀 Arquitectura

La plataforma ha sido diseñada para ser rápida, segura y no depender de un servidor backend para la práctica de SQL.

*   **Frontend:** React 19 + TypeScript + Vite.
*   **Estilos:** Tailwind CSS v4 para un diseño moderno, minimalista y mobile-first. Animaciones manejadas con `framer-motion`.
*   **Motor SQL Client-Side:** `sql.js` (SQLite compilado a WebAssembly). Cada lección y el explorador libre levantan una instancia en memoria.
*   **Editor de Código:** Monaco Editor (`@monaco-editor/react`) proporcionando autocompletado y resaltado de sintaxis profesional.
*   **Estado y Gamificación:** `zustand` con persistencia en `localStorage`. Guarda el progreso, experiencia (XP) y medallas del usuario.
*   **Modo Explorador:** Utiliza `localStorage` codificado en Base64 para mantener la persistencia de las bases de datos creadas libremente por el usuario entre recargas.
*   **PWA (Progressive Web App):** Configurada con `vite-plugin-pwa` permitiendo instalar la aplicación en escritorio y dispositivos móviles, y uso offline.

## 🎓 Estructura Pedagógica

El currículo se divide en niveles:
1.  **Fundamentos:** SELECT, WHERE, ORDER BY, LIMIT.
2.  **Intermedio:** JOIN, GROUP BY, HAVING, Funciones agregadas. Incluye un mini-proyecto académico.
3.  **Avanzado:** Subconsultas, Vistas. Incluye un mini-proyecto de inventarios.
4.  **Maestro:** Transacciones, Optimización e Índices (EXPLAIN). Finaliza con un proyecto bancario complejo.

El sistema de validación compara los resultados (filas, columnas, tipos de datos) y analiza sintácticamente las consultas del usuario utilizando heurísticas y expresiones regulares para dar feedback inmediato y preciso.

## 🛠️ Instrucciones de Despliegue y Desarrollo

### Requisitos
* Node.js (v18+)

### Desarrollo Local

1. Instala las dependencias:
   `npm install`
2. Inicia el servidor de desarrollo:
   `npm run dev &`
3. Ejecuta las pruebas:
   `npm run test`

### Construcción para Producción

1. Compila el proyecto (incluye la generación de los Service Workers para PWA):
   `npm run build`
2. Los archivos estáticos listos para producción estarán en la carpeta `dist/`.

### Despliegue
Al ser una aplicación 100% estática (JAMStack), puedes desplegar la carpeta `dist/` en cualquier proveedor de hosting estático gratuito como:
* Vercel
* Netlify
* GitHub Pages
* Cloudflare Pages

*Nota: Asegúrate de que tu servidor estático esté configurado para enrutar todas las peticiones a `index.html` (comportamiento estándar de SPA) y servir correctamente los archivos `.wasm` (MIME type: `application/wasm`).*
