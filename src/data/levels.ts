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
    title: "3. Orden y Límite (ORDER BY, LIMIT)",
    description: "Cómo ordenar resultados y limitar la cantidad.",
    theory: "Puedes ordenar los resultados con `ORDER BY columna [ASC|DESC]` y limitar cuántos quieres ver con `LIMIT numero`.\n\n`SELECT * FROM productos ORDER BY precio DESC LIMIT 5;`",
    task: "Selecciona el nombre y la edad de los usuarios, ordenados por edad de mayor a menor, y muestra solo los 2 mayores.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, edad INTEGER);
      INSERT INTO usuarios (nombre, edad) VALUES ('Ana', 25), ('Carlos', 30), ('Luis', 22), ('Marta', 28), ('Jose', 35);
    `,
    expectedQuery: "SELECT nombre, edad FROM usuarios ORDER BY edad DESC LIMIT 2;"
  },

  // Nivel 2: Intermedio
  {
    id: "lvl2-1",
    level: 2,
    title: "4. Uniendo tablas (JOIN)",
    description: "Conecta información de dos tablas usando JOIN.",
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. `JOIN` (o INNER JOIN) permite unirlos basándose en una columna común.\n\n`SELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;`",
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
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por departamento).\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;`",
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
    title: "6. Filtrando grupos (HAVING)",
    description: "Uso de HAVING para filtrar resultados agrupados.",
    theory: "`WHERE` filtra filas antes de agrupar, pero `HAVING` filtra después de agrupar (ideal para funciones de agregación).\n\n`SELECT departamento, SUM(salario) FROM empleados GROUP BY departamento HAVING SUM(salario) > 50000;`",
    task: "Muestra las categorías y su cantidad de productos, pero solo de aquellas categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Teclado', 'Electronica'), ('Libreta', 'Papeleria');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;"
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
    title: "8. Transacciones",
    description: "Agrupar múltiples operaciones para garantizar la integridad de datos.",
    theory: "Una transacción permite ejecutar varias consultas de forma segura. Si una falla, ninguna se aplica (Rollback). Si todas funcionan, se guardan (Commit). En SQLite, se inicia con `BEGIN TRANSACTION;`.\n\nNota: Para pasar este reto, escribe un `BEGIN TRANSACTION;` inserta un nuevo registro en 'cuentas' y finaliza con `SELECT * FROM cuentas;`",
    task: "Inicia una transacción (`BEGIN TRANSACTION;`), inserta una cuenta con nombre 'Ahorros' y saldo 1000 en la tabla `cuentas`, y luego haz un `SELECT * FROM cuentas;` para ver el resultado.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, nombre TEXT, saldo REAL);
      INSERT INTO cuentas (nombre, saldo) VALUES ('Principal', 500);
    `,
    expectedQuery: "SELECT * FROM cuentas UNION ALL SELECT 2, 'Ahorros', 1000;"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "9. Vistas (CREATE VIEW)",
    description: "Crear tablas virtuales basadas en consultas.",
    theory: "Una vista (`VIEW`) es una consulta guardada como si fuera una tabla virtual. Útil para simplificar consultas complejas.\n\n`CREATE VIEW vista_activos AS SELECT * FROM usuarios WHERE activo = 1;`\n\nNota: Crea la vista y haz un `SELECT * FROM vista_vip;` para pasar la validación.",
    task: "Crea una vista llamada `vista_vip` que contenga a los clientes con compras mayores a 1000. Luego haz un `SELECT * FROM vista_vip;`.",
    seed: `
      CREATE TABLE clientes (id INTEGER PRIMARY KEY, nombre TEXT, compras REAL);
      INSERT INTO clientes (nombre, compras) VALUES ('Ana', 1500), ('Luis', 500), ('Pedro', 2000);
    `,
    expectedQuery: "SELECT * FROM clientes WHERE compras > 1000;"
  },

  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "10. Proyecto: Sistema de Ventas",
    description: "Uniendo todo: reportes complejos en un entorno empresarial.",
    theory: "En el mundo real, tendrás que unir múltiples tablas, agrupar y ordenar para generar reportes estratégicos para la empresa.",
    task: "Genera un reporte que muestre el nombre del 'vendedor', el total vendido en dinero y la cantidad de ventas. Une 'vendedores' con 'ventas', agrupa por vendedor, y ordena por total vendido de mayor a menor.",
    seed: `
      CREATE TABLE vendedores (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE ventas (id INTEGER PRIMARY KEY, vendedor_id INTEGER, monto REAL);
      INSERT INTO vendedores (nombre) VALUES ('Laura'), ('Diego'), ('Carmen');
      INSERT INTO ventas (vendedor_id, monto) VALUES (1, 500), (1, 200), (2, 1000), (3, 100), (2, 50);
    `,
    expectedQuery: "SELECT vendedores.nombre, SUM(ventas.monto) as total_vendido, COUNT(ventas.id) as cantidad_ventas FROM vendedores JOIN ventas ON vendedores.id = ventas.vendedor_id GROUP BY vendedores.nombre ORDER BY total_vendido DESC;"
  },
  {
    id: "lvl4-2",
    level: 4,
    title: "11. Explorador Libre (Sandbox)",
    description: "Modo libre para experimentar con la base de datos.",
    theory: "Bienvenido al Explorador Libre. Aquí no hay tareas específicas. Puedes crear tablas (`CREATE TABLE`), insertar datos (`INSERT INTO`), crear índices (`CREATE INDEX`), o cualquier comando SQL que desees probar.\n\nRecuerda que SQLite procesará tus consultas y podrás ver el esquema actual en el panel lateral.",
    task: "Prueba crear una tabla nueva y hacer un SELECT. (No hay validación en este modo, ¡experimenta libremente!).",
    seed: `
      CREATE TABLE sandbox_demo (id INTEGER PRIMARY KEY, mensaje TEXT);
      INSERT INTO sandbox_demo (mensaje) VALUES ('¡Bienvenido al modo libre!');
    `,
    expectedQuery: "SELECT 1;",
    isFreeExplorer: true
  }
];
