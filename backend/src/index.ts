import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import prisma from "./db.js";
import { authenticate } from "./middleware/auth.js";
import authRouter from "./routes/auth.js";
import patternsRouter from "./routes/patterns.js";
import categoriesRouter from "./routes/categories.js";
import cartRouter from "./routes/cart.js";
import wishlistRouter from "./routes/wishlist.js";
import ordersRouter from "./routes/orders.js";
import reviewsRouter from "./routes/reviews.js";
import subscribeRouter from "./routes/subscribe.js";
import dollsRouter from "./routes/dolls.js";
import menuRouter from "./routes/menu.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// 1. CORS
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

// 2. Парсеры тела запросов
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// 3. Логирование входящих HTTP-запросов
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    const time = new Date().toLocaleTimeString("ru-RU", { hour12: false });
    console.log(`[${time}] ${req.method} ${req.originalUrl} ${res.statusCode} — ${duration}ms`);
  });
  next();
});

// 4. Определение пользователя по токену
app.use(authenticate);

// 5. Проверка работоспособности
app.get("/", (_req: Request, res: Response) => {
  res.json({
    name: "GOOSE Fashion House API (TypeScript)",
    version: "1.0.0",
    database: "SQLite (dev.db)",
    status: "running",
  });
});

app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "ok",
      database: "connected (SQLite / dev.db)",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown database error";
    res.status(503).json({
      status: "error",
      database: "disconnected",
      error: message,
    });
  }
});

// 6. Подключение маршрутов API
app.use("/api/auth", authRouter);
app.use("/api/patterns", patternsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/subscribe", subscribeRouter);
app.use("/api/dolls", dollsRouter);
app.use("/api/menu", menuRouter);

// 7. 404
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "NotFound",
    message: `Маршрут ${req.method} ${req.originalUrl} не найден`,
  });
});

// 8. 500
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Ошибка сервера:", err);
  res.status(err.status || 500).json({
    error: err.name || "InternalServerError",
    message: err.message || "Внутренняя ошибка сервера",
  });
});

// 9. Запуск сервера
export const server = app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});

export default app;
