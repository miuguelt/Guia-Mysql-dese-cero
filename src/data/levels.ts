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
    theory: "Una base de datos almacena información estructurada en tablas (filas y columnas). Para leer datos, usamos la sentencia SELECT.\n\nSELECT * FROM empleados; selecciona todas las columnas de la tabla empleados.",
    task: "Selecciona todas las columnas de la tabla usuarios.",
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
    theory: "A veces no quieres todos los datos, solo los que cumplen una condición. Para eso usamos WHERE.\n\nSELECT * FROM empleados WHERE edad > 25;",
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
    theory: "Las bases de datos relacionales separan datos en diferentes tablas. JOIN permite unirlos.\n\nSELECT e.nombre, d.departamento FROM empleados e JOIN departamentos d ON e.dept_id = d.id;",
    task: "Une la tabla clientes y pedidos para mostrar el nombre del cliente y el total de su pedido.",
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
    theory: "GROUP BY agrupa filas que tienen los mismos valores para calcular un resumen (ej. total vendido por empleado).\n\nSELECT departamento, COUNT(*) FROM empleados GROUP BY departamento;",
    task: "Cuenta cuántos productos hay en cada categoría usando la tabla productos.",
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
    title: "5. Índices y Rendimiento",
    description: "Uso de CREATE INDEX para optimizar búsquedas.",
    theory: "Los índices mejoran la velocidad de las consultas. Aunque la sintaxis varía ligeramente, se crean así:\n\nCREATE INDEX idx_nombre ON empleados(nombre);\n\n*(Nota: En esta plataforma, debes hacer un SELECT después para validar el reto)*",
    task: "Crea un índice llamado idx_precio en la columna precio de la tabla productos y luego selecciona todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30);
    `,
    expectedQuery: "CREATE INDEX idx_precio ON productos(precio); SELECT * FROM productos;"
  },
  {
    id: "lvl3-2",
    level: 3,
    title: "6. Transacciones",
    description: "Uso de BEGIN, COMMIT y ROLLBACK.",
    theory: "Las transacciones agrupan múltiples operaciones en una unidad de trabajo segura. Si algo falla, puedes usar ROLLBACK. Si todo va bien, usas COMMIT.\n\nBEGIN TRANSACTION; UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1; COMMIT;\n\n*(Nota: Haz un SELECT final para validar)*",
    task: "Inicia una transacción, actualiza el saldo de la cuenta 1 a 500, haz COMMIT y selecciona todas las cuentas.",
    seed: `
      CREATE TABLE cuentas (id INTEGER PRIMARY KEY, saldo REAL);
      INSERT INTO cuentas (saldo) VALUES (1000);
    `,
    expectedQuery: "BEGIN TRANSACTION; UPDATE cuentas SET saldo = 500 WHERE id = 1; COMMIT; SELECT * FROM cuentas;"
  },
  // Nivel 4: Maestro
  {
    id: "lvl4-1",
    level: 4,
    title: "7. Subconsultas Complejas",
    description: "Consultas dentro de otras consultas.",
    theory: "Una subconsulta es un SELECT anidado dentro de otro SELECT, INSERT, UPDATE, o DELETE.\n\nSELECT nombre FROM empleados WHERE salario > (SELECT AVG(salario) FROM empleados);",
    task: "Encuentra los productos cuyo precio es mayor al precio promedio de todos los productos.",
    seed: `
      CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
      INSERT INTO productos (nombre, precio) VALUES ('A', 10), ('B', 50), ('C', 30), ('D', 100);
    `,
    expectedQuery: "SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);"
  },
  // Nivel 5: Explorador Libre
  {
    id: "lvl5-1",
    level: 5,
    title: "Explorador Libre",
    description: "Un entorno seguro para experimentar sin validaciones.",
    theory: "Has llegado al modo sandbox.\n\nAquí no hay retos ni validaciones obligatorias. Puedes crear tablas (CREATE TABLE), insertar datos (INSERT), borrar, actualizar o probar las consultas más locas que se te ocurran.\n\nUtiliza el esquema de la izquierda para ver cómo cambia la estructura de tu base de datos en tiempo real.",
    task: "Experimenta libremente. ¡Crea tu propio mini-proyecto SQL!",
    seed: "",
    expectedQuery: "SELECT 1;",
    isFreeExplorer: true
  }
];
