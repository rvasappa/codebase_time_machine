import { Router, Request, Response, NextFunction } from 'express';
import { GraphService } from '../services/graphService';
import Repository from '../models/Repository';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const graphService = new GraphService();

router.get('/:repoId/commit-graph', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 100 } = req.query;
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const graphData = await graphService.getCommitGraph(repository.url, Number(limit));
    
    res.json(graphData);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/file-evolution/:filePath(*)', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const graphData = await graphService.getFileEvolution(req.params.filePath);
    
    res.json(graphData);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/pattern-evolution/:pattern', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const graphData = await graphService.getPatternEvolution(req.params.pattern);
    
    res.json(graphData);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/ownership', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const ownership = await graphService.getCodeOwnership();
    
    res.json(ownership);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/complexity-trends', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { filePath } = req.query;
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const trends = await graphService.getComplexityTrends(filePath as string);
    
    res.json(trends);
  } catch (error) {
    next(error);
  }
});

export default router;