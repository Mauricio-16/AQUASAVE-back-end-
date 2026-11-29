-- Active: 1792099478519@@127.0.0.1@3306@aquasave
drop DATABASE if exists aquasave;

create DATABASE aquasave;
use aquasave;

drop TABLE if exists usuarios;
CREATE TABLE usuarios (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'usuario'
);

UPDATE usuarios SET rol = 'usuario  ' WHERE correo = 'mauricio@correo.com';
drop TABLE if exists dispositivos;
CREATE TABLE dispositivos (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    zona VARCHAR(100) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo',
    litros_base decimal(10,2) NOT NULL DEFAULT 0.00,
    litros_consumidos decimal(10,2) NOT NULL DEFAULT 0.00
);

INSERT INTO dispositivos (nombre, zona, estado, litros_base, litros_consumidos) VALUES
  ('AQUASAVE 01', 'Bloque A', 'activo', 120, 78),
  ('AQUASAVE 02', 'Bloque B', 'activo', 95, 61),
  ('AQUASAVE 03', 'Cafetería', 'mantenimiento', 150, 150);