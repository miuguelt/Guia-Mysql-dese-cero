export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
  isFreeExplorer?: boolean;
}

export const lessons: Lesson[] = [
  // Nivel 1: Fundamentos
  {
    id: "lvl1-1",
    level: 1,
    title: "1. ¿Qué es una Base de Datos?",
    description: "Introducción a bases de datos relacionales y SELECT básico.",
    theory: "Una base de datos almacena información estructurada en tablas (filas y columnas). Para leer datos, usamos la sentencia `SELECT`.\n\n`SELECT * FROM empleados;` selecciona todas las columnas de la tabla empleados.",
    task: "Selecciona todas las columnas de la tabla `usuarios`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22);
    `,
    expectedQuery: "SELECT * FROM usuarios;"
  },
  {
    id: "lvl1-2",
    level: 1,
    title: "2. Filtrando datos (WHERE)",
    description: "Uso de la cláusula WHERE para filtrar.",
    theory: "A veces no quieres todos los datos, solo los que cumplen una condición. Para eso usamos `WHERE`.\n\n`SELECT * FROM empleados WHERE edad > 25;`",
    task: "Selecciona a todos los usuarios que tengan más de 25 años.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios WHERE edad > 25;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "3. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` permite unirlos.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
    task: "Une la tabla `clientes` y `pedidos` para mostrar el nombre del cliente y el total de su pedido.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total REAL);
      INSERT INTO clientes (nombre) VALUES ('Ana'), ('Carlos');
      INSERT INTO pedidos (cliente_id, total) VALUES (1, 150.5), (2, 300.0);
    `,
    expectedQuery: "SELECT clientes.nombre, pedidos.total FROM clientes JOIN pedidos ON clientes.id = pedidos.cliente_id;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "4. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "5. Creación de Tablas (DDL)",
    description: "Aprende a crear tus propias tablas y definir tipos de datos.",
    theory: "El lenguaje de definición de datos (DDL) te permite crear la estructura de tu base de datos.\n\n`CREATE TABLE personas (id INTEGER PRIMARY KEY, nombre TEXT);`\n\n*Nota: Para que el sistema valide tu ejercicio, debes terminar con un SELECT comprobando la estructura o los datos.*",
    task: "Crea una tabla llamada `mascotas` con las columnas `id` (INTEGER) y `nombre` (TEXT). Luego ejecuta `SELECT * FROM mascotas;` para validar.",
    seed: ``,
    expectedQuery: "CREATE TABLE mascotas (id INTEGER, nombre TEXT); SELECT * FROM mascotas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "6. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "7. Transacciones y Vistas",
    description: "Controla operaciones atómicas y crea vistas guardadas.",
    theory: "Las transacciones agrupan comandos (`BEGIN TRANSACTION; ... COMMIT;`). Las vistas guardan consultas para su uso posterior (`CREATE VIEW nombre AS SELECT...`).\n\n*Nota: Debes terminar con un SELECT sobre la vista creada para validar tu trabajo.*",
    task: "Crea una vista llamada `vista_usuarios` que seleccione todos los nombres de la tabla `usuarios`. Luego ejecuta `SELECT * FROM vista_usuarios;`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO usuarios (nombre) VALUES ('Admin'), ('Editor');
    `,
    expectedQuery: "CREATE VIEW vista_usuarios AS SELECT nombre FROM usuarios; SELECT * FROM vista_usuarios;"
  },
  // Nivel 5: Explorador
  {
    id: "lvl5-1",
    level: 5,
    title: "Modo Explorador Libre",
    description: "Entorno Sandbox libre de restricciones.",
    theory: "¡Bienvenido al Explorador Libre!\n\nAquí no hay misiones obligatorias ni consultas esperadas. Puedes:\n- Crear tablas (CREATE TABLE)\n- Insertar datos (INSERT)\n- Borrar (DELETE/DROP)\n- Probar tus propias consultas complejas.\n\nAbajo a la derecha podrás ver el esquema actual de tu base de datos y cómo cambia en tiempo real.",
    task: "¡Sé creativo! Intenta diseñar el esquema de un sistema de ventas, una biblioteca, o un juego de rol.",
    seed: ``,
    expectedQuery: "",
    isFreeExplorer: true
  }
];
