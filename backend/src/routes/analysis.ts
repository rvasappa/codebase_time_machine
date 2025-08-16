import { Router, Request, Response, NextFunction } from 'express';
import { GitAnalyzer } from '../services/gitAnalyzer';
import { SemanticAnalyzer } from '../services/semanticAnalyzer';
import { GraphService } from '../services/graphService';
import Repository from '../models/Repository';
import AnalysisCache from '../models/AnalysisCache';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const gitAnalyzer = new GitAnalyzer();
let semanticAnalyzer: SemanticAnalyzer | null = null;
const graphService = new GraphService();

const getSemanticAnalyzer = () => {
  if (!semanticAnalyzer) {
    try {
      semanticAnalyzer = new SemanticAnalyzer();
    } catch (error) {
      console.warn('Semantic analyzer not available - Anthropic API key may not be configured');
    }
  }
  return semanticAnalyzer;
};

router.post('/:repoId/analyze', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    repository.analysisStatus = 'analyzing';
    repository.analysisProgress = 0;
    await repository.save();
    
    res.json({ message: 'Analysis started', repositoryId: repository._id });
    
    // Start async analysis
    analyzeRepositoryAsync(repository);
  } catch (error) {
    next(error);
  }
});

async function analyzeRepositoryAsync(repository: any) {
  try {
    await gitAnalyzer.cloneRepository(repository.url);
    const commits = await gitAnalyzer.getCommitHistory(repository.settings.maxCommitsToAnalyze);
    
    let analyzed = 0;
    for (const commit of commits) {
      const diff = await gitAnalyzer.getCommitDetails(commit.hash);
      
      const analyzer = getSemanticAnalyzer();
      if (!analyzer) {
        continue;
      }
      const analysis = await analyzer.analyzeCommit(
        diff.diff || '',
        commit.message,
        commit.files?.map(f => f.path) || []
      );
      
      await graphService.addCommit(commit, repository.url, analysis);
      
      analyzed++;
      repository.analysisProgress = Math.round((analyzed / commits.length) * 100);
      await repository.save();
      
      await AnalysisCache.create({
        repositoryId: repository._id,
        commitHash: commit.hash,
        analysisType: 'commit',
        result: analysis,
        metadata: {
          processingTime: Date.now(),
        },
      });
    }
    
    repository.analysisStatus = 'completed';
    repository.lastAnalyzed = new Date();
    await repository.save();
  } catch (error) {
    repository.analysisStatus = 'failed';
    await repository.save();
  }
}

router.get('/:repoId/commit/:hash', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const cached = await AnalysisCache.findOne({
      repositoryId: repository._id,
      commitHash: req.params.hash,
      analysisType: 'commit',
    });
    
    if (cached) {
      return res.json(cached.result);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const commit = await gitAnalyzer.getCommitDetails(req.params.hash);
    
    const analyzer = getSemanticAnalyzer();
    if (!analyzer) {
      return res.status(503).json({ error: 'Semantic analysis not available' });
    }
    const analysis = await analyzer.analyzeCommit(
      commit.diff || '',
      commit.message,
      commit.files?.map(f => f.path) || []
    );
    
    await AnalysisCache.create({
      repositoryId: repository._id,
      commitHash: req.params.hash,
      analysisType: 'commit',
      result: analysis,
      metadata: {
        processingTime: Date.now(),
      },
    });
    
    res.json(analysis);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/patterns', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const cached = await AnalysisCache.findOne({
      repositoryId: repository._id,
      analysisType: 'pattern',
    });
    
    if (cached) {
      return res.json(cached.result);
    }
    
    await gitAnalyzer.cloneRepository(repository.url);
    const fileTree = await gitAnalyzer.getFileTree();
    
    const sampleCode = new Map<string, string>();
    // Get sample files (simplified for demo)
    
    const analyzer = getSemanticAnalyzer();
    if (!analyzer) {
      return res.json([]);
    }
    const patterns = await analyzer.identifyArchitecturalPatterns(fileTree, sampleCode);
    
    await AnalysisCache.create({
      repositoryId: repository._id,
      analysisType: 'pattern',
      result: patterns,
      metadata: {
        processingTime: Date.now(),
      },
    });
    
    res.json(patterns);
  } catch (error) {
    next(error);
  }
});

router.get('/:repoId/insights', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const repository = await Repository.findById(req.params.repoId);
    
    if (!repository) {
      throw new AppError('Repository not found', 404);
    }
    
    const analyzer = getSemanticAnalyzer();
    if (!analyzer) {
      return res.json({ trends: [], recommendations: [], risks: [] });
    }
    const insights = await analyzer.generateInsights(repository);
    
    res.json(insights);
  } catch (error) {
    next(error);
  }
});

export default router;