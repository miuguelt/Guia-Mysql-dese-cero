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
  {
    id: "lvl1-3",
    level: 1,
    title: "3. Ordenando datos (ORDER BY)",
    description: "Uso de la cláusula ORDER BY para ordenar resultados.",
    theory: "Puedes ordenar los resultados de tu consulta usando `ORDER BY` seguido de la columna. Usa `DESC` para orden descendente.\n\n`SELECT * FROM empleados ORDER BY salario DESC;`",
    task: "Selecciona todos los usuarios ordenados por edad de mayor a menor (descendente).",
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
    description: "Uso de LIMIT para obtener un número específico de filas.",
    theory: "Si solo necesitas los primeros resultados (por ejemplo, el 'Top 3'), usa `LIMIT`.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 3;`",
    task: "Obtén los 2 usuarios más jóvenes (menor edad).",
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
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (o `INNER JOIN`) permite unirlos devolviendo solo los registros que tienen coincidencias en ambas tablas.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores en filas de resumen. Se usa a menudo con funciones agregadas (COUNT, MAX, MIN, SUM, AVG).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados después de agrupar.",
    theory: "`WHERE` no se puede usar con funciones agregadas. Para eso existe `HAVING`, que filtra los grupos.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías que tienen más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Teclado', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },
  {
    id: "lvl2-4",
    level: 2,
    title: "Mini-Proyecto: Sistema Académico",
    description: "Aplica JOIN y GROUP BY en un contexto real.",
    theory: "En este mini-proyecto, trabajarás con estudiantes y sus calificaciones. Tienes las tablas `estudiantes` y `calificaciones`.",
    task: "Obtén el nombre de cada estudiante junto con su nota promedio. Muestra solo aquellos con un promedio mayor o igual a 7.0.",
    seed: `
      CREATE TABLE estudiantes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE calificaciones (id INTEGER PRIMARY KEY, estudiante_id INTEGER, nota REAL);
      INSERT INTO estudiantes (nombre) VALUES ('Ana'), ('Carlos'), ('Luis');
      INSERT INTO calificaciones (estudiante_id, nota) VALUES (1, 8.0), (1, 9.0), (2, 5.0), (2, 6.0), (3, 7.0), (3, 8.0);
    `,
    expectedQuery: "SELECT estudiantes.nombre, AVG(calificaciones.nota) FROM estudiantes JOIN calificaciones ON estudiantes.id = calificaciones.estudiante_id GROUP BY estudiantes.nombre HAVING AVG(calificaciones.nota) >= 7.0;"
  },

  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "8. Subconsultas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT. Útil cuando necesitas un valor calculado para tu consulta principal.\n\n`SELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);`",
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
    title: "9. Vistas (Views)",
    description: "Creando tablas virtuales.",
    theory: "Una Vista (View) es una tabla virtual basada en el resultado de una consulta SQL. Facilita las consultas complejas.\n\n`CREATE VIEW vista_empleados AS SELECT nombre, departamento FROM empleados;`",
    task: "Crea una vista llamada `vista_caros` que contenga los productos con precio mayor a 40. La validación se hará consultando la vista.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    // In SQLite, we can validate if they created the view by doing a SELECT from it.
    // The expectedQuery represents the state we want to achieve.
    expectedQuery: "SELECT * FROM productos WHERE precio > 40;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "Mini-Proyecto: Inventario",
    description: "Uso avanzado de LEFT JOIN y manejo de nulos.",
    theory: "A veces quieres todos los registros de la primera tabla, incluso si no hay coincidencias en la segunda. Para eso usas `LEFT JOIN`.\n\n`IFNULL(columna, valor_pordefecto)` sirve para manejar valores NULL.",
    task: "Muestra el nombre de todos los productos y la cantidad en stock. Si un producto no tiene registro en stock, muestra la cantidad como 0 (usa IFNULL o COALESCE).",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE stock (producto_id INTEGER PRIMARY KEY, cantidad INTEGER);
      INSERT INTO productos (nombre) VALUES ('Laptop'), ('Raton'), ('Teclado');
      INSERT INTO stock (producto_id, cantidad) VALUES (1, 10), (3, 50);
    `,
    expectedQuery: "SELECT productos.nombre, IFNULL(stock.cantidad, 0) FROM productos LEFT JOIN stock ON productos.id = stock.producto_id;"
  },

  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "10. Transacciones",
    description: "Garantizando la integridad de los datos.",
    theory: "Una transacción agrupa varias operaciones SQL en una sola unidad lógica de trabajo. Si una falla, todas se deshacen (ROLLBACK). Si todas tienen éxito, se confirman (COMMIT).\n\n`BEGIN TRANSACTION; UPDATE cuenta1 SET saldo = saldo - 100; UPDATE cuenta2 SET saldo = saldo + 100; COMMIT;`\n\n*(Nota: En esta práctica web simularemos el resultado de una transacción completada)*",
    task: "Transfiere 50 de la cuenta de 'Ana' (id 1) a la de 'Carlos' (id 2). Haz 2 operaciones UPDATE.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT, saldo REAL);
      INSERT INTO cuentas (id, titular, saldo) VALUES (1, 'Ana', 200), (2, 'Carlos', 100);
    `,
    expectedQuery: "SELECT id, titular, CASE WHEN id=1 THEN 150 WHEN id=2 THEN 150 END AS saldo FROM cuentas;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "11. Optimización e Índices",
    description: "Mejorando la velocidad de las consultas.",
    theory: "Un índice ayuda a la base de datos a encontrar datos más rápido, como el índice de un libro. Son vitales en tablas grandes.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\nEl comando `EXPLAIN QUERY PLAN` te muestra cómo SQLite ejecutará tu consulta.",
    task: "Crea un índice llamado `idx_precio` en la columna `precio` de la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_precio';"
  },
  {
    id: "lvl4-3",
    level: 4,
    title: "Proyecto Final: Sistema Bancario",
    description: "El reto definitivo combinando todo lo aprendido.",
    theory: "Este es tu examen final. Tienes tablas de `clientes`, `cuentas` y `transacciones`. Un cliente puede tener varias cuentas.",
    task: "Genera un reporte que muestre: Nombre del cliente, número de cuentas que tiene, y el saldo total sumando todas sus cuentas. Ordena a los clientes por saldo total de mayor a menor.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, cliente_id INTEGER, saldo REAL);
      INSERT INTO clientes (id, nombre) VALUES (1, 'Corp Alpha'), (2, 'Beta LLC'), (3, 'Gamma Inc');
      INSERT INTO cuentas (id, cliente_id, saldo) VALUES (101, 1, 5000), (102, 1, 2000), (201, 2, 10000), (301, 3, 500);
    `,
    expectedQuery: "SELECT clientes.nombre, COUNT(cuentas.id), SUM(cuentas.saldo) FROM clientes JOIN cuentas ON clientes.id = cuentas.cliente_id GROUP BY clientes.id ORDER BY SUM(cuentas.saldo) DESC;"
  }
];
