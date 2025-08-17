import { Router, Request, Response, NextFunction } from 'express';
import { GitAnalyzer } from '../services/gitAnalyzer';
import { GraphService } from '../services/graphService';
import Repository from '../models/Repository';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();
const gitAnalyzer = new GitAnalyzer();
const graphService = new GraphService();

router.post('/clone', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { url, branch } = req.body;
    
    if (!url) {
      throw new AppError('Repository URL is required', 400);
    }
    
    let repository = await Repository.findOne({ url });
    
    if (!repository) {
      repository = new Repository({
        url,
        name: url.split('/').pop()?.replace('.git', '') || 'unknown',
        defaultBranch: branch || 'main',
        analysisStatus: 'pending',
      });
      await repository.save();
    }
    
    repository.analysisStatus = 'analyzing';
    repository.analysisProgress = 10;
    await repository.save();
    
    const repoPath = await gitAnalyzer.cloneRepository(url, branch);
    const repoInfo = await gitAnalyzer.getRepositoryInfo(url);
    
    // Try to create in Neo4j but don't fail if it doesn't work
    try {
      await graphService.createRepository(url, repoInfo.name);
    } catch (error) {
      logger.warn('Could not create repository in Neo4j, continuing without graph features')
    }
    
    repository.name = repoInfo.name;
    repository.defaultBranch = repoInfo.branch;
    repository.totalCommits = repoInfo.totalCommits;
    repository.totalAuthors = repoInfo.authors.size;
    repository.analysisProgress = 30;
    await repository.save();
    
    res.json({
      message: 'Repository cloned successfully',
      repository: {
        id: repository._id,
        url: repository.url,
        name: repository.name,
        branch: repository.defaultBranch,
        totalCommits: repository.totalCommits,
        totalAuthors: repository.totalAuthors,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repositories = await Repository.find()
      .sort({ createdAt: -1 })
      .select('-__v');
    
    res.json(repositories);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    res.json(repository);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/commits', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 100, skip = 0, branch } = req.query;
    const repository = await Repository.findById(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const commits = await gitAnalyzer.getCommitHistory(
      Number(limit),
      Number(skip),
      branch as string
    );
    
    res.json(commits);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/branches', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const branches = await gitAnalyzer.getBranches();
    
    res.json(branches);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/authors', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const authors = await gitAnalyzer.getAuthors();
    
    const authorArray = Array.from(authors.entries()).map(([email, commits]) => ({
      email,
      commits,
    }));
    
    res.json(authorArray.sort((a, b) => b.commits - a.commits));
  } catch (error) {
    next(error);
  }
});

router.get('/:id/file-tree', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { commit } = req.query;
    const repository = await Repository.findById(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const fileTree = await gitAnalyzer.getFileTree(commit as string);
    
    res.json(fileTree);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findByIdAndDelete(req.params.id);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    res.json({ message: 'Repository deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;