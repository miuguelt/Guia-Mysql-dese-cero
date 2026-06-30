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
  {
    id: "lvl1-3",
    level: 1,
    title: "3. Mini-Proyecto: Inventario",
    description: "Crea una consulta para mostrar todo el inventario ordenado.",
    theory: "Has aprendido `SELECT` y `WHERE`. Con `ORDER BY` puedes ordenar resultados (ASC o DESC) y con `LIMIT` restringir el número de resultados.\n\n`SELECT * FROM tabla ORDER BY columna DESC LIMIT 5;`",
    task: "Selecciona los 3 productos más caros de la tabla `inventario`.",
    seed: `
      CREATE TABLE inventario (id INTEGER PRIMARY KEY, producto TEXT, precio REAL);
      INSERT INTO inventario (producto, precio) VALUES ('Teclado', 30.5), ('Monitor', 200), ('Raton', 25), ('Impresora', 150), ('Webcam', 45);
    `,
    expectedQuery: "SELECT * FROM inventario ORDER BY precio DESC LIMIT 3;"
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
    title: "5. Mini-Proyecto: Sistema Académico",
    description: "Agrupa y filtra con HAVING para encontrar cursos con baja inscripción.",
    theory: "`HAVING` es como `WHERE` pero se aplica a grupos después de usar `GROUP BY`.\n\n`SELECT curso, COUNT(*) FROM alumnos GROUP BY curso HAVING COUNT(*) > 10;`",
    task: "Muestra el `curso_id` y el número de alumnos inscritos, solo para cursos con más de 2 alumnos.",
    seed: `
      CREATE TABLE inscripciones (id INTEGER PRIMARY KEY, curso_id INTEGER, alumno TEXT);
      INSERT INTO inscripciones (curso_id, alumno) VALUES (101, 'Ana'), (101, 'Luis'), (101, 'Marta'), (102, 'Carlos'), (102, 'Jose'), (103, 'Maria');
    `,
    expectedQuery: "SELECT curso_id, COUNT(*) FROM inscripciones GROUP BY curso_id HAVING COUNT(*) > 2;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "5. Subconsultas",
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
    title: "7. Mini-Proyecto: Sistema Bancario",
    description: "Transacciones (Simulación de COMMIT / ROLLBACK mediante un UPDATE con CASE).",
    theory: "En la vida real usarías `BEGIN TRANSACTION`. Aquí practicaremos actualizar saldos de forma segura usando `UPDATE` con una subconsulta o caso complejo.\nPara pasar este reto, primero haz un UPDATE para transferir $50 de Ana a Carlos. Luego, haz un SELECT total. Para este reto simplificado, debes devolver los balances finales de Ana y Carlos.",
    task: "Escribe una sola consulta SELECT que devuelva los balances de 'Ana' y 'Carlos' asumiendo que Ana le transfirió 50 a Carlos. (Nota: Escribe directamente el SELECT que muestre Ana con 150 y Carlos con 250, usando UNION o una tabla temporal para la validación).",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT, balance REAL);
      INSERT INTO cuentas (titular, balance) VALUES ('Ana', 200), ('Carlos', 200);
    `,
    expectedQuery: "SELECT titular, balance FROM cuentas WHERE titular IN ('Ana', 'Carlos') ORDER BY titular;"
  },
  // Nivel 5: Explorador
  {
    id: "lvl5-1",
    level: 5,
    title: "Modo Explorador Libre",
    description: "Crea, inserta y explora sin validaciones restrictivas.",
    theory: "Bienvenido al Explorador Libre. Aquí no hay validaciones. Puedes probar DDL (CREATE, DROP, ALTER) y DML (INSERT, UPDATE, DELETE) libremente. Ejecuta consultas para ver cómo cambia el esquema y los datos.",
    task: "Eres libre. ¡Experimenta con el motor SQL local!",
    seed: "",
    expectedQuery: "",
    isFreeExplorer: true
  }
];
