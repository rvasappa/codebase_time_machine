import mongoose, { Schema, Document } from 'mongoose';

export interface IRepository extends Document {
  url: string;
  name: string;
  description?: string;
  defaultBranch: string;
  totalCommits: number;
  totalAuthors: number;
  languages: Map<string, number>;
  lastAnalyzed?: Date;
  analysisStatus: 'pending' | 'analyzing' | 'completed' | 'failed';
  analysisProgress: number;
  metadata: {
    stars?: number;
    forks?: number;
    issues?: number;
    createdAt?: Date;
    updatedAt?: Date;
  };
  settings: {
    autoAnalyze: boolean;
    analyzeInterval: number;
    maxCommitsToAnalyze: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const RepositorySchema = new Schema<IRepository>(
  {
    url: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: String,
    defaultBranch: {
      type: String,
      default: 'main',
    },
    totalCommits: {
      type: Number,
      default: 0,
    },
    totalAuthors: {
      type: Number,
      default: 0,
    },
    languages: {
      type: Map,
      of: Number,
      default: new Map(),
    },
    lastAnalyzed: Date,
    analysisStatus: {
      type: String,
      enum: ['pending', 'analyzing', 'completed', 'failed'],
      default: 'pending',
    },
    analysisProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    metadata: {
      stars: Number,
      forks: Number,
      issues: Number,
      createdAt: Date,
      updatedAt: Date,
    },
    settings: {
      autoAnalyze: {
        type: Boolean,
        default: true,
      },
      analyzeInterval: {
        type: Number,
        default: 86400000, // 24 hours in ms
      },
      maxCommitsToAnalyze: {
        type: Number,
        default: 1000,
      },
    },
  },
  {
    timestamps: true,
  }
);

RepositorySchema.index({ url: 1, analysisStatus: 1 });
RepositorySchema.index({ createdAt: -1 });

export default mongoose.model<IRepository>('Repository', RepositorySchema);