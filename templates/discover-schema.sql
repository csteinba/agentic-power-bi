-- Read-only. Works on SQL Server, Azure SQL, PostgreSQL and MySQL.
-- 1. Which tables and columns exist?
SELECT table_schema, table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'sys')
ORDER BY table_schema, table_name, ordinal_position;

-- 2. Is a dimension key unique? Both counts must match and nulls must be 0.
-- SELECT COUNT(*) AS row_count, COUNT(DISTINCT product_key) AS key_count,
--        SUM(CASE WHEN product_key IS NULL THEN 1 ELSE 0 END) AS null_keys
-- FROM dbo.dim_product;

-- 3. Which period does the fact cover, and do fact rows lack a dimension row?
-- SELECT MIN(order_date) AS first_date, MAX(order_date) AS last_date, COUNT(*) AS row_count FROM dbo.fact_sales;
-- SELECT COUNT(*) AS orphans FROM dbo.fact_sales f
-- LEFT JOIN dbo.dim_product p ON p.product_key = f.product_key WHERE p.product_key IS NULL;
