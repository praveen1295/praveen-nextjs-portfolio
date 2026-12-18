import mongoose, { Document, Schema } from "mongoose";
import { ProjectCategory } from "@/types/portfolio";

export interface IProject extends Document {
  slug: string;
  name: string;
  category: ProjectCategory;
  badge: string;
  period: string;
  url: string;
  summary: string;
  highlights: string[];
  stack: string[];
  order: number;
  isVisible: boolean;
}

const projectSchema = new Schema<IProject>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Software", "Automation"],
      required: true,
    },
    badge: { type: String, required: true },
    period: { type: String, required: true },
    url: { type: String, default: "" },
    summary: { type: String, required: true },
    highlights: [{ type: String }],
    stack: [{ type: String }],
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Project ||
  mongoose.model<IProject>("Project", projectSchema);
