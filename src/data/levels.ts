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
    title: "3. Ordenando y Limitando (ORDER BY, LIMIT)",
    description: "Uso de ORDER BY y LIMIT para controlar la salida.",
    theory: "Con `ORDER BY` puedes ordenar los resultados por una columna (ASCendente o DESCendente). Con `LIMIT` puedes restringir cuántas filas devolver.\n\nEjemplo: `SELECT * FROM usuarios ORDER BY edad DESC LIMIT 5;`",
    task: "Selecciona el nombre y la edad de los 2 usuarios más jóvenes.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28), ('Sofia', 21);
    `,
    expectedQuery: "SELECT nombre, edad FROM usuarios ORDER BY edad ASC LIMIT 2;"
  },
  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "4. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (o INNER JOIN) permite unirlos basándose en una columna en común.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    title: "5. Agrupación (GROUP BY)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado o conteo de filas).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla `productos`.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Monitor', 'Electronica');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria;"
  },
  {
    id: "lvl2-3",
    level: 2,
    title: "6. Filtrando Agrupaciones (HAVING)",
    description: "Filtra grupos usando HAVING después de un GROUP BY.",
    theory: "Mientras que `WHERE` filtra filas antes de agrupar, `HAVING` filtra grupos después de aplicar `GROUP BY`.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra las categorías de productos que tienen más de 2 productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Monitor', 'Electronica'), ('Auriculares', 'Electronica');
    `,
    expectedQuery: "SELECT categoria FROM productos GROUP BY categoria HAVING COUNT(*) > 2;"
  },
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
    title: "7. Subconsultas",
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
    title: "8. Índices",
    description: "Crear un índice para mejorar el rendimiento de búsqueda.",
    theory: "Un índice es una estructura de datos que mejora la velocidad de las operaciones de recuperación de datos.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\n**Importante:** Después de crear el índice, debes hacer un `SELECT * FROM sqlite_master WHERE type='index';` para validar tu respuesta.",
    task: "Crea un índice llamado `idx_correo` en la columna `correo` de la tabla `usuarios`, y luego selecciona los índices desde sqlite_master.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, correo TEXT);
      INSERT INTO usuarios (nombre, correo) VALUES ('Ana', 'ana@email.com');
    `,
    expectedQuery: "SELECT * FROM sqlite_master WHERE type='index' AND name='idx_correo';"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "9. Transacciones",
    description: "Uso de BEGIN, COMMIT y ROLLBACK.",
    theory: "Las transacciones agrupan múltiples operaciones en una unidad de trabajo atómica.\n\n`BEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1; COMMIT;`\n\nRealiza las operaciones y termina con un `SELECT * FROM cuentas;`.",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), resta 50 del saldo de la cuenta con id 1, suma 50 a la cuenta con id 2, confirma los cambios (`COMMIT;`), y finalmente devuelve todas las filas de la tabla `cuentas` (`SELECT * FROM cuentas;`).",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (id, saldo) VALUES (1, 100.0), (2, 50.0);
    `,
    expectedQuery: "SELECT * FROM cuentas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "10. Mini-Proyecto: Sistema de Ventas",
    description: "Escribe una consulta compleja que una múltiples tablas.",
    theory: "En sistemas reales, a menudo necesitas unir múltiples tablas, calcular métricas y ordenar resultados al mismo tiempo.",
    task: "Escribe una consulta que muestre el `nombre` del cliente y el gasto total (`SUM(cantidad * precio)`) como 'gasto_total', solo para clientes que hayan gastado más de 100, ordenado de mayor a menor gasto.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER);
      CREATE TABLE detalles_pedido (pedido_id INTEGER, producto_id INTEGER, cantidad INTEGER);

      INSERT INTO clientes VALUES (1, 'Alice'), (2, 'Bob'), (3, 'Charlie');
      INSERT INTO productos VALUES (1, 'Widget', 10.0), (2, 'Gadget', 25.5), (3, 'SuperWidget', 50.0);
      INSERT INTO pedidos VALUES (1, 1), (2, 1), (3, 2), (4, 3);
      INSERT INTO detalles_pedido VALUES (1, 1, 5), (1, 2, 2), (2, 3, 1), (3, 1, 1), (4, 3, 5);
    `,
    expectedQuery: "SELECT c.nombre, SUM(dp.cantidad * p.precio) as gasto_total FROM clientes c JOIN pedidos pe ON c.id = pe.cliente_id JOIN detalles_pedido dp ON pe.id = dp.pedido_id JOIN productos p ON dp.producto_id = p.id GROUP BY c.id HAVING gasto_total > 100 ORDER BY gasto_total DESC;"
  }
];
