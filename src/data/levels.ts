export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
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
  {
    id: "lvl1-3",
    level: 1,
    title: "3. Ordenando Resultados (ORDER BY)",
    description: "Ordena los datos devueltos usando ORDER BY.",
    theory: "`ORDER BY` se usa para ordenar los resultados de la consulta por una o más columnas, de forma ascendente (ASC) o descendente (DESC).\n\n`SELECT * FROM empleados ORDER BY salario DESC;`",
    task: "Selecciona todos los usuarios ordenados por edad de mayor a menor (DESC).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28);
    `,
    expectedQuery: "SELECT * FROM usuarios ORDER BY edad DESC;"
  },
  {
    id: "lvl1-4",
    level: 1,
    title: "4. Limitando Resultados (LIMIT)",
    description: "Limita la cantidad de filas que devuelve la consulta.",
    theory: "`LIMIT` se utiliza para especificar el número máximo de registros que se deben devolver. Es muy útil en tablas grandes.\n\n`SELECT * FROM usuarios LIMIT 5;`",
    task: "Obtén los 2 usuarios más jóvenes. (Pista: Usa ORDER BY y LIMIT).",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28), ('Pedro', 19);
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
    title: "6. Agrupación (GROUP BY)",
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
    id: "lvl2-3",
    level: 2,
    title: "7. Filtrando Grupos (HAVING)",
    description: "Uso de HAVING para filtrar datos agrupados.",
    theory: "`HAVING` es como el `WHERE`, pero se aplica después de agrupar los datos con `GROUP BY`. Sirve para filtrar basándose en funciones agregadas.\n\n`SELECT departamento, COUNT(*) as total FROM empleados GROUP BY departamento HAVING total > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto y la cantidad de productos en ellas.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Teclado', 'Electronica'), ('Cable', 'Accesorios');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  {
    id: "lvl2-4",
    level: 2,
    title: "8. Subconsultas Básico",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "9. Vistas (CREATE VIEW)",
    description: "Crea tablas virtuales basadas en consultas.",
    theory: "Una Vista (`VIEW`) es una tabla virtual basada en el resultado de una consulta SQL. Permite encapsular consultas complejas y reutilizarlas fácilmente.\n\n`CREATE VIEW vista_empleados AS SELECT nombre, salario FROM empleados WHERE activo = 1;`",
    task: "En SQLite, las vistas se crean y se consultan. Para este reto, escribe solo una consulta SELECT que utilice una vista preexistente llamada `ventas_altas` que contiene las ventas mayores a 1000.",
    seed: `
      CREATE TABLE ventas (id INTEGER, total REAL);
      INSERT INTO ventas VALUES (1, 500), (2, 1200), (3, 800), (4, 1500);
      CREATE VIEW ventas_altas AS SELECT * FROM ventas WHERE total > 1000;
    `,
    expectedQuery: "SELECT * FROM ventas_altas;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "10. Uso de CASE WHEN",
    description: "Lógica condicional dentro de tus consultas.",
    theory: "La estructura `CASE` pasa por condiciones y devuelve un valor cuando la primera condición se cumple (como un if-then-else).\n\n`SELECT nombre, CASE WHEN edad < 18 THEN 'Menor' ELSE 'Mayor' END as tipo FROM usuarios;`",
    task: "Selecciona el nombre y el 'nivel_stock' de la tabla productos: 'BAJO' si el stock es menor a 10, 'ALTO' si es mayor o igual a 10.",
    seed: `
      CREATE TABLE productos (id INTEGER, nombre TEXT, stock INTEGER);
      INSERT INTO productos VALUES (1, 'Teclado', 5), (2, 'Monitor', 15), (3, 'Raton', 8);
    `,
    expectedQuery: "SELECT nombre, CASE WHEN stock < 10 THEN 'BAJO' ELSE 'ALTO' END FROM productos;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "11. Optimizando con EXPLAIN",
    description: "Comprende cómo el motor de base de datos ejecuta tu consulta.",
    theory: "Anteponer `EXPLAIN QUERY PLAN` a una consulta te muestra cómo SQLite planea ejecutarla, lo que ayuda a identificar cuellos de botella y si se usan índices.\n\n`EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE email = 'a@b.com';`",
    task: "Ejecuta EXPLAIN QUERY PLAN sobre un SELECT a la tabla `usuarios` filtrando por nombre igual a 'Ana'.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE INDEX idx_nombre ON usuarios(nombre);
      INSERT INTO usuarios (nombre) VALUES ('Ana'), ('Beto');
    `,
    expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE nombre = 'Ana';"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "12. Mini-Proyecto: Sistema de Ventas",
    description: "Combina lo aprendido en un caso de negocio real.",
    theory: "Un sistema de ventas real requiere cruzar datos de Clientes, Pedidos, Detalles de Pedido y Productos para obtener reportes valiosos.",
    task: "Obtén el nombre del cliente y el monto total gastado por cada uno (multiplicando cantidad * precio unitario en los detalles). Agrupa por cliente y ordena por el monto total de forma descendente.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE pedido_detalle (pedido_id INTEGER, producto_id INTEGER, cantidad INTEGER);

      INSERT INTO clientes VALUES (1, 'Empresa A'), (2, 'Empresa B');
      INSERT INTO productos VALUES (1, 'Servidor', 2000), (2, 'Licencia', 500);
      INSERT INTO pedidos VALUES (101, 1), (102, 2), (103, 1);
      INSERT INTO pedido_detalle VALUES (101, 1, 2), (102, 2, 10), (103, 2, 5);
    `,
    expectedQuery: "SELECT c.nombre, SUM(pd.cantidad * p.precio) as total_gastado FROM clientes c JOIN pedidos pe ON c.id = pe.cliente_id JOIN pedido_detalle pd ON pe.id = pd.pedido_id JOIN productos p ON pd.producto_id = p.id GROUP BY c.nombre ORDER BY total_gastado DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "13. Mini-Proyecto: Sistema Académico",
    description: "Reporte complejo de estudiantes y notas.",
    theory: "Las consultas en sistemas académicos a menudo buscan promedios, identificar estudiantes en riesgo, o los mejores de la clase usando subconsultas o GROUP BY.",
    task: "Encuentra el nombre del estudiante y su promedio de notas, pero solo muestra a aquellos cuyo promedio sea mayor a 8.0.",
    seed: `
      CREATE TABLE estudiantes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE notas (estudiante_id INTEGER, materia TEXT, nota REAL);

      INSERT INTO estudiantes VALUES (1, 'Maria'), (2, 'Juan'), (3, 'Pedro');
      INSERT INTO notas VALUES (1, 'Mat', 9.5), (1, 'Fis', 8.5), (2, 'Mat', 6.0), (2, 'Fis', 7.0), (3, 'Mat', 9.0), (3, 'Fis', 9.0);
    `,
    expectedQuery: "SELECT e.nombre, AVG(n.nota) FROM estudiantes e JOIN notas n ON e.id = n.estudiante_id GROUP BY e.nombre HAVING AVG(n.nota) > 8.0;"
  }
];
