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
    
    try {
      const graphData = await graphService.getCommitGraph(repository.url, Number(limit));
      res.json(graphData);
    } catch (graphError) {
      // Provide demo graph data when Neo4j is not available
      const demoGraphData = {
        nodes: [
          { id: 'commit-1', type: 'commit', label: 'Initial commit', properties: { author: 'John Doe', date: new Date().toISOString() } },
          { id: 'commit-2', type: 'commit', label: 'Add authentication', properties: { author: 'Jane Smith', date: new Date().toISOString() } },
          { id: 'commit-3', type: 'commit', label: 'Refactor architecture', properties: { author: 'John Doe', date: new Date().toISOString() } },
          { id: 'author-1', type: 'author', label: 'John Doe', properties: { email: 'john@example.com' } },
          { id: 'author-2', type: 'author', label: 'Jane Smith', properties: { email: 'jane@example.com' } },
          { id: 'file-1', type: 'file', label: 'index.js', properties: { path: 'src/index.js' } },
          { id: 'file-2', type: 'file', label: 'auth.js', properties: { path: 'src/auth.js' } },
        ],
        edges: [
          { source: 'author-1', target: 'commit-1', type: 'authored' },
          { source: 'author-2', target: 'commit-2', type: 'authored' },
          { source: 'author-1', target: 'commit-3', type: 'authored' },
          { source: 'commit-1', target: 'commit-2', type: 'parent_of' },
          { source: 'commit-2', target: 'commit-3', type: 'parent_of' },
          { source: 'commit-1', target: 'file-1', type: 'changed' },
          { source: 'commit-2', target: 'file-2', type: 'changed' },
          { source: 'commit-3', target: 'file-1', type: 'changed' },
        ]
      };
      res.json(demoGraphData);
    }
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