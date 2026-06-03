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
  {
    id: "lvl2-2",
    level: 2,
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
  // Nivel 3: Avanzado
  {
    id: "lvl3-1",
    level: 3,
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
    id: "lvl3-2",
    level: 3,
    title: "6. DDL: Creando Tablas e Índices",
    description: "Crea tu propia estructura y optimízala.",
    theory: "Las sentencias DDL (Data Definition Language) modifican la estructura de la base de datos. Para crear una tabla usamos `CREATE TABLE`.\nPara mejorar la velocidad de búsqueda usamos `CREATE INDEX`.\nNota: Para pasar esta lección, crea el índice y luego ejecuta un `SELECT * FROM sqlite_master;` al final.",
    task: "Crea un índice llamado `idx_usuario_email` en la columna `email` de la tabla `usuarios`. ¡No olvides incluir `SELECT * FROM sqlite_master;` al final de tu consulta para validar tu resultado!",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, email TEXT);
      INSERT INTO usuarios (email) VALUES ('a@test.com');
    `,
    expectedQuery: "CREATE INDEX idx_usuario_email ON usuarios(email);\nSELECT * FROM sqlite_master;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "7. Transacciones",
    description: "Garantiza la integridad de los datos.",
    theory: "Las transacciones agrupan múltiples operaciones en una sola unidad de trabajo lógica (ACID). Si algo falla, puedes deshacer los cambios (ROLLBACK). Si todo va bien, los guardas (COMMIT).\n\nEmpieza con `BEGIN TRANSACTION;`.\nTermina con `COMMIT;`.\nNota: Asegúrate de hacer un SELECT final para ver los resultados.",
    task: "Inicia una transacción, transfiere 100 de la cuenta 1 a la cuenta 2 (UPDATE) y haz COMMIT. Luego muestra todas las cuentas con `SELECT * FROM cuentas;`.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (id, saldo) VALUES (1, 500.0), (2, 200.0);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1; UPDATE cuentas SET saldo = saldo + 100 WHERE id = 2; COMMIT; SELECT * FROM cuentas;"
  },
  // Nivel 5: Explorador Libre (Sandbox)
  {
    id: "lvl5-1",
    level: 5,
    title: "Explorador Libre",
    description: "Crea tus propias tablas, experimenta y descubre.",
    theory: "¡Felicidades! Has llegado al modo de Exploración Libre.\n\nAquí no hay reglas ni misiones estrictas. Eres el arquitecto de tu propia base de datos.\n\nUtiliza comandos DDL (CREATE, DROP, ALTER) para moldear la estructura, DML (INSERT, UPDATE, DELETE) para gestionar datos y DQL (SELECT) para consultar tu información.\n\nEl esquema de tu base de datos se actualizará automáticamente a la derecha.",
    task: "Experimenta libremente. Crea tablas, inserta datos, y explora tu base de datos sin límites.",
    seed: "",
    expectedQuery: "",
    isFreeExplorer: true
  }
];
