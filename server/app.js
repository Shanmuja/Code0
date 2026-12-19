import express from "express";
import mongoose from "mongoose";
import { isCalendarDate, Loan } from "./loan.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/loans", async (_req, res, next) => {
    try {
      const loans = await Loan.find().sort({ createdAt: -1 }).lean();
      res.json(loans);
    } catch (error) { next(error); }
  });

  app.post("/api/loans", async (req, res, next) => {
    try {
      if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({ error: "Request body must be an object." });
      }
      const { item, borrower, dueDate } = req.body;
      if (typeof item !== "string" || typeof borrower !== "string" || typeof dueDate !== "string") {
        return res.status(400).json({ error: "Item, borrower and due date are required." });
      }
      const cleanItem = item.trim();
      const cleanBorrower = borrower.trim();
      if (!cleanItem || cleanItem.length > 80) return res.status(400).json({ error: "Item must be 1–80 characters." });
      if (!cleanBorrower || cleanBorrower.length > 80) return res.status(400).json({ error: "Borrower must be 1–80 characters." });
      if (!isCalendarDate(dueDate)) return res.status(400).json({ error: "Due date must be a valid calendar date." });
      const loan = await Loan.create({ item: cleanItem, borrower: cleanBorrower, dueDate, returnedAt: null });
      res.status(201).json(loan);
    } catch (error) { next(error); }
  });

  app.patch("/api/loans/:id/return", async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Malformed loan ID." });
      const returnedAt = new Date();
      const loan = await Loan.findOneAndUpdate(
        { _id: req.params.id, returnedAt: null },
        { $set: { returnedAt } },
        { new: true }
      );
      if (loan) return res.json(loan);
      const existing = await Loan.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: "Loan not found." });
      res.json(existing);
    } catch (error) { next(error); }
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && "body" in error) return res.status(400).json({ error: "Malformed JSON." });
    if (error?.type === "entity.too.large") return res.status(413).json({ error: "Request body too large." });
    res.status(500).json({ error: "Internal server error." });
  });
  return app;
}
