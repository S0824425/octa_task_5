-- Создание роли и БД для локальной разработки.
-- Запуск: psql -U postgres -h localhost -f server/database/setup.sql
SELECT 'CREATE ROLE workflow LOGIN PASSWORD ''super'''
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'workflow')\gexec

SELECT 'CREATE DATABASE workflow OWNER workflow'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'workflow')\gexec
