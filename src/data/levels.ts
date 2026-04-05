export interface Lesson {
  id: string;
  title: string;
  description: string;
  theory: string;
  task: string;
  seed: string;
  expectedQuery: string;
  level: number;
  xpReward: number;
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
    expectedQuery: "SELECT * FROM usuarios;",
    xpReward: 50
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
    expectedQuery: "SELECT * FROM usuarios WHERE edad > 25;",
    xpReward: 50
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
    expectedQuery: "SELECT clientes.nombre, pedidos.total FROM clientes JOIN pedidos ON clientes.id = pedidos.cliente_id;",
    xpReward: 100
  },
  {
    id: "lvl2-2",
    level: 2,
    title: "4. Agrupación (GROUP BY y HAVING)",
    description: "Agrupa resultados para aplicar funciones como SUM o COUNT y fíltralos con HAVING.",
    theory: "`GROUP BY` agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n`HAVING` filtra grupos enteros de la misma forma que WHERE filtra filas individuales.\n\n`SELECT departamento, COUNT(*) FROM empleados GROUP BY departamento HAVING COUNT(*) > 5;`",
    task: "Muestra la categoría y cuántos productos tiene usando `productos`, pero solo de las categorías que tengan más de 1 producto.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, categoria TEXT);
      INSERT INTO productos (nombre, categoria) VALUES ('Laptop', 'Electronica'), ('Raton', 'Electronica'), ('Silla', 'Muebles'), ('Mesa', 'Muebles'), ('Reloj', 'Accesorios');
    `,
    expectedQuery: "SELECT categoria, COUNT(*) FROM productos GROUP BY categoria HAVING COUNT(*) > 1;",
    xpReward: 100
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
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);",
    xpReward: 150
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "6. Vistas e Índices",
    description: "Optimiza consultas con CREATE INDEX.",
    theory: "Los índices son como el índice de un libro, aceleran enormemente la búsqueda de registros, pero ocupan espacio.\n\n`CREATE INDEX idx_nombre ON empleados(nombre);`",
    task: "Crea un índice llamado `idx_correo` sobre la columna `correo` de la tabla `usuarios`. Después ejecuta `SELECT * FROM usuarios;`.",
    seed: `
      CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nombre TEXT, correo TEXT);
      INSERT INTO usuarios (nombre, correo) VALUES ('Ana', 'ana@email.com');
    `,
    expectedQuery: "CREATE INDEX idx_correo ON usuarios(correo); SELECT * FROM usuarios;",
    xpReward: 150
  },
  {
    id: "lvl3-3",
    level: 3,
    title: "7. Transacciones",
    description: "Mantén la integridad de los datos.",
    theory: "Una transacción permite ejecutar múltiples consultas como un solo bloque. Si algo falla, se deshace.\n\n`BEGIN TRANSACTION; UPDATE cuenta SET saldo = saldo - 10; COMMIT;`",
    task: "Inicia una transacción con `BEGIN TRANSACTION;`, actualiza el saldo de la cuenta 1 a 0, y termina seleccionando todo de la tabla `cuentas`.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (id, saldo) VALUES (1, 100.0);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = 0 WHERE id = 1; COMMIT; SELECT * FROM cuentas;",
    xpReward: 200
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "8. Modo Libre: Explorador de Esquemas",
    description: "¡Felicidades por llegar al nivel Maestro! Ahora eres libre para experimentar.",
    theory: "En este modo puedes crear tus propias tablas, insertar datos, construir joins complejos y probar todo lo que has aprendido. Las consultas no están restringidas por validaciones estrictas de un resultado esperado.",
    task: "Usa el editor de abajo para crear tablas e insertar datos. ¡Observa cómo aparece la estructura en el visualizador de esquemas!",
    seed: `
      CREATE TABLE mi_primera_tabla (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        mensaje TEXT,
        creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      INSERT INTO mi_primera_tabla (mensaje) VALUES ('¡Hola mundo de base de datos!');
    `,
    expectedQuery: "",
    xpReward: 500,
    isFreeExplorer: true
  }
];
