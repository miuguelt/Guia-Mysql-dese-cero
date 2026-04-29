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
    title: "3. Ordenando datos (ORDER BY)",
    description: "Uso de la cláusula ORDER BY para ordenar resultados.",
    theory: "Puedes ordenar los resultados de tu consulta usando `ORDER BY`. Por defecto ordena de forma ascendente (ASC), pero puedes especificar descendente con (DESC).\n\n`SELECT * FROM empleados ORDER BY edad DESC;`",
    task: "Selecciona todos los usuarios y ordénalos por edad de mayor a menor.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando resultados (LIMIT)",
    description: "Uso de LIMIT para restringir el número de filas.",
    theory: "A veces solo necesitas los primeros resultados de una consulta. Usamos `LIMIT` para esto.\n\n`SELECT * FROM empleados LIMIT 2;`",
    task: "Selecciona solo a los 2 usuarios más jóvenes.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad ASC LIMIT 2;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "5. Uniendo tablas (JOIN)",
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
  {
    id: "lvl2-2",
    level: 2,
    title: "6. Funciones Agregadas",
    description: "Uso de funciones como COUNT, SUM, AVG, MIN y MAX.",
    theory: "Las funciones agregadas realizan cálculos sobre un conjunto de valores para devolver un solo valor. Ejemplos: `COUNT()` cuenta filas, `SUM()` suma valores, `AVG()` calcula el promedio.\n\n`SELECT SUM(salario) FROM empleados;`",
    task: "Calcula el total de todas las ventas en la tabla `ventas`.",
    seed: `
      CREATE TABLE ventas (id INTEGER PRIMARY KEY, total REAL);
      INSERT INTO ventas (total) VALUES (100.5), (200.0), (50.0);
    `,
    expectedQuery: "SELECT SUM(total) FROM ventas;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones agregadas.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-4",
    level: 2,
    title: "8. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados agrupados.",
    theory: "`HAVING` es como `WHERE`, pero se usa para filtrar después de agrupar con `GROUP BY`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "9. Subconsultas",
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
    id: "lvl3-2",
    level: 3,
    title: "10. Vistas (VIEWS)",
    description: "Crear tablas virtuales basadas en consultas.",
    theory: "Una vista es una consulta guardada como si fuera una tabla. Permite simplificar consultas complejas.\n\n`CREATE VIEW vista_empleados AS SELECT nombre FROM empleados;`",
    task: "Crea una vista llamada `vista_caros` con los productos cuyo precio sea mayor a 40. Luego selecciona todo de la vista.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > 40;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "11. Índices (INDEX)",
    description: "Mejorando el rendimiento de las consultas.",
    theory: "Los índices aceleran la búsqueda de datos en una tabla, aunque ralentizan las inserciones/actualizaciones.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`",
    task: "Crea un índice llamado `idx_precio` en la columna `precio` de la tabla `productos`. Luego haz un SELECT de toda la tabla.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "12. Sistema de Ventas (Mini-proyecto)",
    description: "Aplica todo lo aprendido en un escenario real.",
    theory: "En este mini-proyecto, actuarás como un analista de datos para una tienda. Deberás unir información de clientes, pedidos y productos para encontrar a los clientes más valiosos.",
    task: "Muestra el nombre del cliente y el total gastado, agrupando por cliente y ordenado por el total gastado de mayor a menor. Solo incluye clientes que hayan gastado más de 100.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, producto_id INTEGER, cantidad INTEGER);

      INSERT INTO clientes (nombre) VALUES ('Alice'), ('Bob'), ('Charlie');
      INSERT INTO productos (nombre, precio) VALUES ('Laptop', 1000), ('Mouse', 20), ('Teclado', 50);
      INSERT INTO pedidos (cliente_id, producto_id, cantidad) VALUES (1, 1, 1), (1, 2, 2), (2, 3, 1), (3, 1, 2);
    `,
    expectedQuery: "SELECT clientes.nombre, SUM(productos.precio * pedidos.cantidad) as total_gastado FROM clientes JOIN pedidos ON clientes.id = pedidos.cliente_id JOIN productos ON pedidos.producto_id = productos.id GROUP BY clientes.nombre HAVING total_gastado > 100 ORDER BY total_gastado DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "13. Transacciones (TCL)",
    description: "Asegurando la integridad de los datos.",
    theory: "Las transacciones agrupan múltiples operaciones en una sola unidad de trabajo. Si algo falla, se puede revertir (ROLLBACK); si todo va bien, se confirma (COMMIT).\n\n`BEGIN TRANSACTION; ... COMMIT;`",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta un nuevo cliente ('David') y luego finaliza con un SELECT de la tabla clientes.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      INSERT INTO clientes (nombre) VALUES ('Alice'), ('Bob');
    `,
    expectedQuery: "SELECT * FROM clientes;"
  },
  // Nivel 5: Explorador Libre
  {
    id: "lvl5-1",
    level: 5,
    title: "Explorador Libre",
    description: "Un entorno para probar tus propias consultas sin restricciones.",
    theory: "¡Felicidades! Has llegado al modo de Explorador Libre.\n\nAquí puedes escribir cualquier sentencia SQL: `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `SELECT`, etc. No hay restricciones ni validaciones automáticas, ¡tú tienes el control total!",
    task: "Prueba a crear tus propias tablas, insertar datos y realizar consultas para ver cómo funciona SQLite.",
    seed: `
      -- Base de datos inicial vacía, pero puedes crear tus tablas aquí
    `,
    expectedQuery: "",
    isFreeExplorer: true
  }
];
