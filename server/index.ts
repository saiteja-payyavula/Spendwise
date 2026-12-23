import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import cors from "cors";
import { z } from "zod";
import prisma from "../lib/prisma";

// eslint-disable-next-line @typescript-eslint/no-namespace
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; name: string; email: string };
    }
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const SESSION_COOKIE = "spendwise_session";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 1000 * 60 * 60 * 24 * 30,
};

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "";
  const cleaned = localPart.replace(/[^a-zA-Z\s._-]/g, "").trim();
  if (!cleaned) return "";
  const firstSegment = cleaned.split(/[._-\s]+/).filter(Boolean)[0] ?? "";
  if (!firstSegment) return "";
  return firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1);
}

// ---------- Auth helpers ----------
const requireUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const userId = req.cookies[SESSION_COOKIE];
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    res.status(401).json({ error: "Invalid session" });
    return;
  }
  req.user = user;
  next();
};

// ---------- Schemas ----------
const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

const profileSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

const transactionSchema = z.object({
  title: z.string().min(1),
  amount: z.number().positive(),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1),
  date: z.string().datetime().or(z.string().date()),
  paymentMethod: z.string().min(1),
  description: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
});

const categorySchema = z.object({
  name: z.string().min(1),
  type: z.enum(["expense", "income"]),
  icon: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  budgetLimit: z.number().nonnegative().optional().nullable(),
});

const budgetSchema = z.object({
  month: z.string().min(1),
  amount: z.number().nonnegative(),
});

// ---------- Auth routes ----------
app.post("/api/auth/register", async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    const normalized = data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) {
      res.status(409).json({ error: "Account already exists" });
      return;
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email: normalized,
        passwordHash,
      },
    });
    res.cookie(SESSION_COOKIE, user.id, COOKIE_OPTIONS);
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);
    const normalized = data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user || !user.passwordHash) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    res.cookie(SESSION_COOKIE, user.id, COOKIE_OPTIONS);
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Login failed" });
  }
});

app.post("/api/auth/google", async (req: Request, res: Response) => {
  try {
    const { email, name, providerAccountId } = req.body as {
      email: string;
      name: string;
      providerAccountId?: string;
    };
    if (!email) {
      res.status(400).json({ error: "Google email is required" });
      return;
    }
    const normalized = email.trim().toLowerCase();
    let user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: name.trim() || deriveNameFromEmail(normalized),
          email: normalized,
          passwordHash: null,
        },
      });
      if (providerAccountId) {
        await prisma.account.create({
          data: {
            userId: user.id,
            provider: "google",
            providerAccountId,
          },
        });
      }
    }
    res.cookie(SESSION_COOKIE, user.id, COOKIE_OPTIONS);
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    res.status(500).json({ error: "Google sign-in failed" });
  }
});

app.get("/api/auth/me", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  res.json({ user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
});

app.put("/api/auth/profile", requireUser, async (req: Request, res: Response) => {
  try {
    const data = profileSchema.parse(req.body);
    const user = req.user!;
    if (data.email && data.email !== user.email) {
      const exists = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
      if (exists) {
        res.status(409).json({ error: "Email already in use" });
        return;
      }
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name ?? undefined,
        email: data.email ? data.email.toLowerCase() : undefined,
        avatarUrl: data.avatarUrl ?? undefined,
      },
    });
    res.json({ user: { id: updated.id, name: updated.name, email: updated.email, avatarUrl: updated.avatarUrl } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Profile update failed" });
  }
});

app.post("/api/auth/logout", (_req: Request, res: Response) => {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

// ---------- Transactions ----------
app.get("/api/transactions", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const { startDate, endDate, category, type } = req.query;
  const where: Record<string, unknown> = { userId: user.id };
  if (startDate) where.date = { ...where.date, gte: new Date(String(startDate)) };
  if (endDate) where.date = { ...where.date, lte: new Date(String(endDate)) };
  if (category) where.category = String(category);
  if (type) where.type = String(type);
  const transactions = await prisma.transaction.findMany({
    where,
    include: { cat: true },
    orderBy: { date: "desc" },
  });
  res.json({ transactions });
});

app.post("/api/transactions", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = transactionSchema.parse(req.body);
    const transaction = await prisma.transaction.create({
      data: {
        title: data.title,
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: new Date(data.date),
        paymentMethod: data.paymentMethod,
        description: data.description ?? null,
        userId: user.id,
        categoryId: data.categoryId ?? undefined,
      },
      include: { cat: true },
    });
    res.status(201).json({ transaction });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

app.put("/api/transactions/:id", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = transactionSchema.partial().parse(req.body);
    const existing = await prisma.transaction.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== user.id) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }
    const transaction = await prisma.transaction.update({
      where: { id: req.params.id },
      data: {
        title: data.title ?? undefined,
        amount: data.amount ?? undefined,
        type: data.type ?? undefined,
        category: data.category ?? undefined,
        date: data.date ? new Date(data.date) : undefined,
        paymentMethod: data.paymentMethod ?? undefined,
        description: data.description ?? undefined,
        categoryId: data.categoryId ?? undefined,
      },
      include: { cat: true },
    });
    res.json({ transaction });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

app.delete("/api/transactions/:id", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const existing = await prisma.transaction.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== user.id) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  await prisma.transaction.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ---------- Categories ----------
app.get("/api/categories", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const categories = await prisma.category.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
  });
  res.json({ categories });
});

app.post("/api/categories", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = categorySchema.parse(req.body);
    const category = await prisma.category.create({
      data: {
        name: data.name,
        type: data.type,
        icon: data.icon ?? null,
        color: data.color ?? null,
        budgetLimit: data.budgetLimit ?? null,
        userId: user.id,
      },
    });
    res.status(201).json({ category });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to create category" });
  }
});

app.put("/api/categories/:id", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = categorySchema.partial().parse(req.body);
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== user.id) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: {
        name: data.name ?? undefined,
        type: data.type ?? undefined,
        icon: data.icon ?? undefined,
        color: data.color ?? undefined,
        budgetLimit: data.budgetLimit ?? undefined,
      },
    });
    res.json({ category });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to update category" });
  }
});

app.delete("/api/categories/:id", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== user.id) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  await prisma.category.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ---------- Budgets ----------
app.get("/api/budgets", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const budgets = await prisma.budget.findMany({
    where: { userId: user.id },
    orderBy: { month: "desc" },
  });
  res.json({ budgets });
});

app.post("/api/budgets", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = budgetSchema.parse(req.body);
    const budget = await prisma.budget.upsert({
      where: { userId_month: { userId: user.id, month: data.month } },
      update: { amount: data.amount },
      create: { userId: user.id, month: data.month, amount: data.amount },
    });
    res.status(201).json({ budget });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to save budget" });
  }
});

app.put("/api/budgets/:id", requireUser, async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const data = budgetSchema.partial().parse(req.body);
    const existing = await prisma.budget.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== user.id) {
      res.status(404).json({ error: "Budget not found" });
      return;
    }
    const budget = await prisma.budget.update({
      where: { id: req.params.id },
      data: { month: data.month ?? undefined, amount: data.amount ?? undefined },
    });
    res.json({ budget });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: err.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: "Failed to update budget" });
  }
});

app.delete("/api/budgets/:id", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const existing = await prisma.budget.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== user.id) {
    res.status(404).json({ error: "Budget not found" });
    return;
  }
  await prisma.budget.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

// ---------- Dashboard ----------
app.get("/api/dashboard/summary", requireUser, async (req: Request, res: Response) => {
  const user = req.user!;
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [transactions, budgets, categories] = await Promise.all([
    prisma.transaction.findMany({ where: { userId: user.id } }),
    prisma.budget.findMany({ where: { userId: user.id } }),
    prisma.category.findMany({ where: { userId: user.id } }),
  ]);

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const monthTx = transactions.filter((t) => t.date.toISOString().slice(0, 7) === monthKey);
  const monthlyIncome = monthTx
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);
  const monthlyExpenses = monthTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  const byCat = new Map<string, number>();
  for (const t of monthTx.filter((t) => t.type === "expense")) {
    byCat.set(t.category, (byCat.get(t.category) || 0) + Number(t.amount));
  }
  const categorySpending = Array.from(byCat.entries()).map(([name, value]) => ({
    name,
    value,
    color: categories.find((c) => c.name === name)?.color ?? "#4F46E5",
  }));

  const monthlyBudget = budgets.find((b) => b.month === monthKey);
  const budgetAmount = monthlyBudget ? Number(monthlyBudget.amount) : 0;
  const usedPercent = budgetAmount > 0 ? Math.round((monthlyExpenses / budgetAmount) * 100) : 0;

  res.json({
    totalBalance: totalIncome - totalExpenses,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings: monthlyIncome - monthlyExpenses,
    totalIncome,
    totalExpenses,
    categorySpending,
    recentTransactions: transactions.slice(0, 6),
    budget: { usedPercent, amount: budgetAmount, spent: monthlyExpenses },
  });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`SpendWise API listening on http://localhost:${PORT}`);
});
