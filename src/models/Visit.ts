import mongoose, { Document, Schema } from 'mongoose';

export interface IVisit extends Document {
  visitorId: string;
  path: string;
  referrer: string;
  sourceLabel: string;
  country: string;
  region: string;
  city: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  browser: string;
  os: string;
  createdAt: Date;
}

const visitSchema = new Schema<IVisit>(
  {
    visitorId: { type: String, required: true, index: true },
    path: { type: String, default: '/' },
    referrer: { type: String, default: '' },
    sourceLabel: { type: String, default: 'Direct' },
    country: { type: String, default: 'Unknown' },
    region: { type: String, default: '' },
    city: { type: String, default: 'Unknown' },
    device: { type: String, enum: ['Desktop', 'Mobile', 'Tablet'], default: 'Desktop' },
    browser: { type: String, default: 'Unknown' },
    os: { type: String, default: 'Unknown' },
  },
  { timestamps: true }
);

export default mongoose.models.Visit || mongoose.model<IVisit>('Visit', visitSchema);
