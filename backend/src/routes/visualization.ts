import { Router, Request, Response, NextFunction } from 'express';
import { GraphService } from '../services/graphService';
import { GitAnalyzer } from '../services/gitAnalyzer';
import Repository from '../models/Repository';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const graphService = new GraphService();
const gitAnalyzer = new GitAnalyzer();

router.get('/:repoId/timeline', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const commits = await gitAnalyzer.getCommitHistory(500);
    
    const timeline = commits.map(commit => ({
      id: commit.hash,
      date: commit.date,
      message: commit.message,
      author: commit.author_name,
      stats: commit.stats,
    }));
    
    res.json(timeline);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/heatmap', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const ownership = await graphService.getCodeOwnership();
    
    const heatmapData = ownership.map((owner: any) => ({
      author: owner.author,
      files: owner.files.map((file: any) => ({
        path: file.file,
        commits: file.commits,
      })),
    }));
    
    res.json(heatmapData);
  } catch (error) {
    next(error);
  }
});

export default router;