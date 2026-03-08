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
    title: "5. Creación de Índices",
    description: "Mejora el rendimiento de las consultas con índices.",
    theory: "Un índice mejora la velocidad de las operaciones de lectura en una tabla a costa de espacio adicional y escrituras más lentas. Se crea típicamente en columnas usadas frecuentemente en cláusulas `WHERE`.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`\n\n**Nota:** Para validar este ejercicio, el motor necesita que tu última instrucción devuelva resultados. Puedes encadenar consultas separadas por punto y coma (`;`).",
    task: "Crea un índice llamado `idx_usuario_email` en la columna `email` de la tabla `usuarios`. Luego, en la misma ejecución, selecciona dicho índice de la tabla de metadatos con: `SELECT * FROM sqlite_master WHERE type='index' AND name='idx_usuario_email';`",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, email TEXT);
      INSERT INTO usuarios (nombre, email) VALUES ('Ana', 'ana@example.com'), ('Carlos', 'carlos@example.com');
    `,
    expectedQuery: "SELECT * FROM sqlite_master WHERE type='index' AND name='idx_usuario_email';"
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "6. Transacciones",
    description: "Asegura la integridad de los datos agrupando operaciones.",
    theory: "Las transacciones agrupan varias operaciones SQL en una sola unidad de trabajo. Si algo falla, se puede deshacer (`ROLLBACK`), asegurando que la base de datos no quede en un estado inconsistente. Si todo es correcto, se confirman los cambios (`COMMIT`).\n\nEn SQLite, inicias con `BEGIN TRANSACTION;`.\n\nEn la base de datos precargada, ya hemos realizado una transferencia bancaria usando una transacción de la cuenta 1 a la 2.",
    task: "Selecciona el saldo de la cuenta con id 2 de la tabla `cuentas` para verificar que la transacción se aplicó correctamente.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, titular TEXT, saldo REAL);
      INSERT INTO cuentas (titular, saldo) VALUES ('Ana', 1000.0), ('Carlos', 500.0);
      BEGIN TRANSACTION;
      UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;
      UPDATE cuentas SET saldo = saldo + 100 WHERE id = 2;
      COMMIT;
    `,
    expectedQuery: "SELECT saldo FROM cuentas WHERE id = 2;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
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
    id: "lvl4-2",
    level: 4,
    title: "8. Mini-Proyecto: Sistema de Inventario",
    description: "Manejo complejo de múltiples tablas y cálculos avanzados.",
    theory: "En aplicaciones reales, necesitas extraer reportes cruzando múltiples tablas, calculando totales, y usando subconsultas o uniones complejas.",
    task: "Encuentra el nombre del producto, la categoría y el valor total del inventario (precio * stock) para todos los productos de la categoría 'Electronica', ordenados por valor total de mayor a menor.",
    seed: `
      CREATE TABLE categorias (id INTEGER PRIMARY KEY, nombre TEXT);
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL, categoria_id INTEGER);
      CREATE TABLE inventario (producto_id INTEGER PRIMARY KEY, stock INTEGER);

      INSERT INTO categorias (nombre) VALUES ('Electronica'), ('Muebles');
      INSERT INTO productos (nombre, precio, categoria_id) VALUES ('Laptop', 1000.0, 1), ('Smartphone', 800.0, 1), ('Silla', 50.0, 2);
      INSERT INTO inventario (producto_id, stock) VALUES (1, 10), (2, 20), (3, 100);
    `,
    expectedQuery: "SELECT p.nombre, c.nombre, (p.precio * i.stock) as valor_total FROM productos p JOIN categorias c ON p.categoria_id = c.id JOIN inventario i ON p.id = i.producto_id WHERE c.nombre = 'Electronica' ORDER BY valor_total DESC;"
  }
];
