import { db } from "@/lib/db";
import { sales, users } from "@/drizzle/schema";
import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 30); // last 30 days

    const result = await db.execute(sql`
      SELECT
        DATE(s."created_at") AS date,
        SUM(s."total_amount") AS "totalRevenue",
        SUM(CASE WHEN u.role IN ('bartender', 'admin') THEN s."total_amount" ELSE 0 END) AS "barSales",
        SUM(CASE WHEN u.role = 'waitress' THEN s."total_amount" ELSE 0 END) AS "floorSales",
        COUNT(s.id) AS "ticketsSold",
        ROUND(SUM(s."total_amount")::numeric / NULLIF(COUNT(s.id), 0), 0) AS "avgCustomerSpend"
      FROM ${sales} s
      JOIN ${users} u ON s.user_id = u.id
      WHERE s.created_at BETWEEN ${start.toISOString()} AND ${today.toISOString()}
      GROUP BY DATE(s.created_at)
      ORDER BY DATE(s.created_at) ASC
    `);

    return NextResponse.json(result);
  } catch (err) {
    console.error("Dashboard data fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}
