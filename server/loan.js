import mongoose from "mongoose";

export function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

const loanSchema = new mongoose.Schema({
  item: { type: String, required: true, trim: true, maxlength: 80 },
  borrower: { type: String, required: true, trim: true, maxlength: 80 },
  dueDate: { type: String, required: true },
  returnedAt: { type: Date, default: null }
}, { timestamps: true });

export const Loan = mongoose.models.Loan || mongoose.model("Loan", loanSchema);
