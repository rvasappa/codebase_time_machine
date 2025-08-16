import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalysisCache extends Document {
  repositoryId: mongoose.Types.ObjectId;
  commitHash?: string;
  filePath?: string;
  analysisType: 'commit' | 'file' | 'pattern' | 'insight' | 'question';
  query?: string;
  result: any;
  metadata: {
    processingTime: number;
    modelUsed?: string;
    tokensUsed?: number;
  };
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AnalysisCacheSchema = new Schema<IAnalysisCache>(
  {
    repositoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    commitHash: {
      type: String,
      index: true,
    },
    filePath: {
      type: String,
      index: true,
    },
    analysisType: {
      type: String,
      enum: ['commit', 'file', 'pattern', 'insight', 'question'],
      required: true,
      index: true,
    },
    query: String,
    result: {
      type: Schema.Types.Mixed,
      required: true,
    },
    metadata: {
      processingTime: {
        type: Number,
        required: true,
      },
      modelUsed: String,
      tokensUsed: Number,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

AnalysisCacheSchema.index({ repositoryId: 1, analysisType: 1, query: 1 });
AnalysisCacheSchema.index({ repositoryId: 1, commitHash: 1, analysisType: 1 });
AnalysisCacheSchema.index({ repositoryId: 1, filePath: 1, analysisType: 1 });

AnalysisCacheSchema.pre('save', function (next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }
  next();
});

export default mongoose.model<IAnalysisCache>('AnalysisCache', AnalysisCacheSchema);