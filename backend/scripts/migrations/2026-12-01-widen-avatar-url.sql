-- 2026-12-01: расширение avatar_url до 8192 символов.
--
-- Причина: VK-ссылки на аватары бывают длиннее 255 символов
-- (например, 'https://sun9-69.vkuserphoto.ru/s/v1/ig2/...' — 294 символа),
-- а колонки создавались как VARCHAR(255) по умолчанию JPA.
--
-- Запуск на проде (PostgreSQL), из каталога backend/:
--   psql "$DATABASE_URL" -f scripts/migrations/2026-12-01-widen-avatar-url.sql
--
-- Скрипт идемпотентен: повторный запуск ничего не меняет.

DO $$
DECLARE
    r record;
BEGIN
    FOR r IN
        SELECT c.table_name, c.column_name
        FROM information_schema.columns c
        WHERE c.table_schema = current_schema()
          AND lower(c.table_name) IN ('persons', 'show_types', 'composition', 'venues', 'productions')
          AND lower(c.column_name) = 'avatar_url'
          AND c.character_maximum_length IS NOT NULL
          AND c.character_maximum_length < 8192
    LOOP
        EXECUTE format(
            'ALTER TABLE %I ALTER COLUMN %I TYPE varchar(8192)',
            r.table_name, r.column_name
        );
        RAISE NOTICE 'avatar_url widened to varchar(8192): %.%', r.table_name, r.column_name;
    END LOOP;
END
$$;
