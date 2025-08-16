import { Router, Request, Response, NextFunction } from 'express';
import { SemanticAnalyzer } from '../services/semanticAnalyzer';
import { GitAnalyzer } from '../services/gitAnalyzer';
import Repository from '../models/Repository';
import AnalysisCache from '../models/AnalysisCache';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const semanticAnalyzer = new SemanticAnalyzer();
const gitAnalyzer = new GitAnalyzer();

router.post('/:repoId/ask', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      throw new AppError('Question is required', 400);
    }
    
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const cached = await AnalysisCache.findOne({
      repositoryId: repository._id,
      analysisType: 'question',
      query: question,
    });
    
    if (cached) {
      return res.json({ answer: cached.result });
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const commits = await gitAnalyzer.getCommitHistory(50);
    
    const answer = await semanticAnalyzer.answerQuestion(question, {
      commits,
    });
    
    await AnalysisCache.create({
      repositoryId: repository._id,
      analysisType: 'question',
      query: question,
      result: answer,
      metadata: {
        processingTime: Date.now(),
      },
    });
    
    res.json({ answer });
  } catch (error) {
    next(error);
  }
});

export default router;