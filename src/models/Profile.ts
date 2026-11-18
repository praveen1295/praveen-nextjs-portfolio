import mongoose, { Document, Schema } from 'mongoose';
import { EducationItem, ExperienceItem, MetricItem, SkillGroup } from '@/types/portfolio';

export interface IProfile extends Document {
  key: string;
  name: string;
  roleTitle: string;
  availabilityBadge: string;
  location: string;
  summary: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  metrics: MetricItem[];
  skills: SkillGroup[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievements: string[];
}

const profileSchema = new Schema<IProfile>(
  {
    key: { type: String, default: 'main', unique: true },
    name: { type: String, required: true },
    roleTitle: { type: String, required: true },
    availabilityBadge: { type: String, required: true },
    location: { type: String, required: true },
    summary: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    metrics: [{ value: String, label: String, color: { type: String, default: 'indigo' } }],
    skills: [{ category: String, title: String, items: [String] }],
    experiences: [
      {
        id: String,
        company: String,
        role: String,
        period: String,
        location: String,
        bullets: [String],
        tags: [String],
      },
    ],
    education: [{ typeLabel: String, title: String, institution: String, period: String }],
    achievements: [String],
  },
  { timestamps: true }
);

export default mongoose.models.Profile || mongoose.model<IProfile>('Profile', profileSchema);
