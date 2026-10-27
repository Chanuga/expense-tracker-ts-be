import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import budgetsRoutes from "./routes/budgets.routes";
import expensesRouter from "./routes/expenses.routes";
import statsRoutes from "./routes/stats.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use(requestLogger);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/expenses", expensesRouter);
app.use("/budgets", budgetsRoutes);
app.use("/stats", statsRoutes); 

app.use(notFound);
app.use(errorHandler);

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
