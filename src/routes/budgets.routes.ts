import { Router } from "express";
import { getBudgets, setBudget } from "../controllers/budgets.controller";

const router = Router();

router.get("/", getBudgets);
router.put("/:category", setBudget);

export default router;
