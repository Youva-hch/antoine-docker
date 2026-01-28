import http from "node:http";
import { Pool } from "pg";

const port = Number(process.env.PORT || 4000);
const pool = new Pool({
  connectionString:
    process.env.PG_CONNECTION_STRING ||
    "postgresql://postgres:postgres@localhost:5433/shop",
});

function parseUrl(req) {
  const base = "http://localhost";
  return new URL(req.url || "/", base);
}

http
  .createServer(async (req, res) => {
    const url = parseUrl(req);

    if (req.method === "GET" && url.pathname === "/api/pg/customers") {
      try {
        const result = await pool.query(
          "SELECT id, email, first_name, last_name, phone, created_at FROM customers ORDER BY id;"
        );
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(result.rows));
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
        res.end(
          JSON.stringify({ error: e instanceof Error ? e.message : String(e) })
        );
      }
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/pg/orders") {
      try {
        const customerId = url.searchParams.get("customerId") || null;
        const result = await pool.query(
          `SELECT o.id, o.customer_id, o.status, o.ordered_at,
            c.first_name AS customer_first_name,
            c.last_name AS customer_last_name,
            (SELECT COALESCE(json_agg(json_build_object(
              'product_id', oi.product_id, 'quantity', oi.quantity, 'unit_price', oi.unit_price,
              'product_name', p.name
            )), '[]'::json) FROM order_items oi
            JOIN products p ON p.id = oi.product_id
            WHERE oi.order_id = o.id) AS items
          FROM orders o
          JOIN customers c ON c.id = o.customer_id
          WHERE ($1::int IS NULL OR o.customer_id = $1)
          ORDER BY o.ordered_at;`,
          [customerId]
        );
        const rows = result.rows.map((r) => ({
          id: r.id,
          customer_id: r.customer_id,
          status: r.status,
          ordered_at: r.ordered_at,
          customer_name: `${r.customer_first_name} ${r.customer_last_name}`,
          items: r.items,
        }));
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(rows));
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
        res.end(
          JSON.stringify({ error: e instanceof Error ? e.message : String(e) })
        );
      }
      return;
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found");
  })
  .listen(port, () => {
    console.log(`API prête → http://localhost:${port}`);
  });
