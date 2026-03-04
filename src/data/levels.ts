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
    description: "Uso de la cláusula ORDER BY para ordenar.",
    theory: "Para ordenar los resultados de una consulta, puedes usar `ORDER BY`. Por defecto ordena de manera ascendente (ASC), pero puedes especificar descendente con (DESC).\n\n`SELECT * FROM empleados ORDER BY salario DESC;`",
    task: "Selecciona todos los usuarios ordenados por su edad de mayor a menor (descendente).",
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
    description: "Uso de la cláusula LIMIT para restringir el número de filas devueltas.",
    theory: "Si solo te interesan los primeros N resultados, puedes usar `LIMIT`. Esto es muy útil cuando buscas el 'top 3' de algo.\n\n`SELECT * FROM empleados ORDER BY salario DESC LIMIT 3;`",
    task: "Selecciona los 2 usuarios más jóvenes.",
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
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (o `INNER JOIN`) permite unir filas de dos o más tablas en base a una columna relacionada entre ellas.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    description: "Agrupa resultados para aplicar funciones agregadas.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen, típicamente con funciones como COUNT(), SUM(), AVG().\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`. Muestra la categoria y la cuenta.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "7. Filtrando agrupaciones (HAVING)",
    description: "Uso de HAVING para filtrar datos después de un GROUP BY.",
    theory: "No puedes usar `WHERE` con funciones agregadas como COUNT() porque `WHERE` se evalúa antes de agrupar. Para filtrar grupos, se usa `HAVING`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra la categoría y la cantidad de productos, pero solo para categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Camiseta', 'Ropa');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
  },

  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "8. Subconsultas",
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
    title: "9. Vistas (Views)",
    description: "Creando tablas virtuales basadas en consultas.",
    theory: "Una Vista (`VIEW`) es una tabla virtual basada en el resultado de una consulta SQL. Facilita las consultas complejas. En este caso simularemos su uso consultando una.\n\n`CREATE VIEW vista_empleados AS SELECT nombre FROM empleados WHERE activo = 1;`",
    task: "Hay una vista llamada `vista_ventas_altas` que contiene las ventas mayores a 100. Selecciona todos los registros de esta vista.",
    seed: `
      CREATE TABLE ventas (id INTEGER PRIMARY KEY, producto TEXT, cantidad INTEGER, total REAL);
      INSERT INTO ventas (producto, cantidad, total) VALUES ('Laptop', 1, 1000), ('Raton', 2, 50), ('Silla', 4, 200);
      CREATE VIEW vista_ventas_altas AS SELECT * FROM ventas WHERE total > 100;
    `,
    expectedQuery: "SELECT * FROM vista_ventas_altas;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "10. Análisis de Consultas (EXPLAIN)",
    description: "Entendiendo el plan de ejecución.",
    theory: "`EXPLAIN QUERY PLAN` se usa para ver cómo la base de datos planea ejecutar tu consulta (si usa índices, si hace escaneos completos). Es vital para optimización.\n\n`EXPLAIN QUERY PLAN SELECT * FROM empleados WHERE nombre = 'Juan';`",
    task: "Obtén el plan de ejecución para la consulta: `SELECT * FROM usuarios WHERE email = 'test@test.com'`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, email TEXT);
      CREATE INDEX idx_email ON usuarios(email);
    `,
    expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM usuarios WHERE email = 'test@test.com';"
  },

  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "11. Proyecto Bancario Simplificado",
    description: "Consulta compleja con JOINs y funciones.",
    theory: "En la vida real tendrás que unir múltiples tablas, agrupar, filtrar y ordenar al mismo tiempo para extraer reportes financieros o métricas clave.",
    task: "Muestra el nombre del cliente y su saldo total sumando todas sus cuentas bancarias. Solo incluye clientes con un saldo total superior a 5000. Ordena los resultados de mayor a menor saldo.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, cliente_id INTEGER, saldo REAL);
      INSERT INTO clientes (nombre) VALUES ('Bruce'), ('Clark'), ('Diana');
      INSERT INTO cuentas (cliente_id, saldo) VALUES (1, 10000), (1, 5000), (2, 3000), (3, 8000), (3, 200);
    `,
    expectedQuery: "SELECT clientes.nombre, SUM(cuentas.saldo) FROM clientes JOIN cuentas ON clientes.id = cuentas.cliente_id GROUP BY clientes.nombre HAVING SUM(cuentas.saldo) > 5000 ORDER BY SUM(cuentas.saldo) DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "12. Sistema de Inventario",
    description: "Encontrando datos faltantes (LEFT JOIN).",
    theory: "`LEFT JOIN` devuelve todos los registros de la tabla izquierda (la primera), y los registros coincidentes de la tabla derecha. Si no hay coincidencia, devuelve NULL. Útil para encontrar registros huérfanos.",
    task: "Encuentra todos los nombres de categorías que NO tienen ningún producto asignado. Utiliza un LEFT JOIN entre categorías y productos.",
    seed: `
      CREATE TABLE categorias (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria_id INTEGER);
      INSERT INTO categorias (nombre) VALUES ('Electronica'), ('Muebles'), ('Ropa'), ('Juguetes');
      INSERT INTO productos (nombre, categoria_id) VALUES ('Laptop', 1), ('Silla', 2);
    `,
    expectedQuery: "SELECT categorias.nombre FROM categorias LEFT JOIN productos ON categorias.id = productos.categoria_id WHERE productos.id IS NULL;"
  }
];
