export interface Lesson {
  isFreeExplorer?: boolean;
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
  // Nivel 3: Avanzado (Adicionales)
  {
    id: "lvl3-2",
    level: 3,
    title: "5. Vistas (CREATE VIEW)",
    description: "Crear una vista para simplificar consultas complejas.",
    theory: "Una vista es una consulta SQL guardada como una tabla virtual.\n\n`CREATE VIEW vista_empleados AS SELECT nombre, departamento FROM empleados;`",
    task: "Crea una vista llamada `vista_productos_caros` que seleccione todos los productos con precio mayor a 50. Luego, haz un SELECT a la vista.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 60), ('C', 30), ('D', 100);
    `,
    expectedQuery: "CREATE VIEW vista_productos_caros AS SELECT * FROM productos WHERE precio > 50; SELECT * FROM vista_productos_caros;"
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
    title: "7. Transacciones",
    description: "Asegurar la integridad de los datos con transacciones.",
    theory: "Las transacciones agrupan múltiples operaciones en una sola unidad lógica de trabajo. Se usa `BEGIN TRANSACTION`, `COMMIT` y `ROLLBACK`.\n\n`BEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1; COMMIT;`",
    task: "Inicia una transacción, actualiza el precio del producto 'A' a 20, y haz commit. Luego selecciona todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE productos SET precio = 20 WHERE nombre = 'A'; COMMIT; SELECT * FROM productos;"
  },
  {
    id: "lvl4-3",
    level: 4,
    title: "Mini-proyecto: Sistema de Ventas",
    description: "Diseña un sistema de ventas básico.",
    theory: "Un sistema de ventas requiere tablas para clientes, productos y pedidos.\n\nAplica lo que has aprendido para resolver este caso empresarial.",
    task: "Crea una tabla `ventas` con `id`, `producto_id` y `cantidad`. Inserta una venta del producto 1 con cantidad 5. Luego selecciona todas las ventas unidas con la tabla productos para mostrar el nombre del producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('Laptop', 1000), ('Raton', 50);
    `,
    expectedQuery: "CREATE TABLE ventas (id INTEGER PRIMARY KEY, producto_id INTEGER, cantidad INTEGER); INSERT INTO ventas (producto_id, cantidad) VALUES (1, 5); SELECT ventas.id, productos.nombre, ventas.cantidad FROM ventas JOIN productos ON ventas.producto_id = productos.id;"
  },
  // Nivel 5: Explorador Libre
  {
    id: "lvl5-1",
    level: 5,
    title: "Explorador Libre",
    description: "Entorno libre para crear tablas y experimentar.",
    theory: "Aquí puedes escribir y ejecutar cualquier consulta SQL sin validaciones.\n\nCrea tablas, inserta datos, y prueba consultas a tu propio ritmo. El esquema de tu base de datos se mostrará visualmente.",
    task: "Escribe tus propias consultas SQL.",
    seed: "",
    expectedQuery: "",
    isFreeExplorer: true
  }
];
