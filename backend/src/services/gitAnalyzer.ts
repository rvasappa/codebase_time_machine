import simpleGit, { SimpleGit, LogResult, DefaultLogFields } from 'simple-git';
import path from 'path';
import fs from 'fs/promises';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import parseDiff from 'parse-diff';

export interface CommitInfo extends DefaultLogFields {
  stats?: {
    insertions: number;
    deletions: number;
    files: number;
  };
  files?: FileChange[];
  diff?: string;
}

export interface FileChange {
  path: string;
  additions: number;
  deletions: number;
  changes: number;
  type: 'added' | 'deleted' | 'modified' | 'renamed';
}

export interface RepositoryInfo {
  url: string;
  name: string;
  branch: string;
  totalCommits: number;
  authors: Set<string>;
  firstCommit?: CommitInfo;
  lastCommit?: CommitInfo;
}

export class GitAnalyzer {
  private git: SimpleGit;
  private repoPath: string = '';
  private cloneDir: string;

  constructor() {
    this.cloneDir = process.env.GIT_CLONE_DIR || './repositories';
    this.git = simpleGit();
  }

  async cloneRepository(repoUrl: string, branch?: string): Promise<string> {
    try {
      await fs.mkdir(this.cloneDir, { recursive: true });
      
      const repoName = this.extractRepoName(repoUrl);
      this.repoPath = path.join(this.cloneDir, repoName);
      
      const exists = await this.checkRepoExists(this.repoPath);
      
      if (exists) {
        logger.info(`Repository already exists at ${this.repoPath}, pulling latest changes`);
        this.git = simpleGit(this.repoPath);
        try {
          await this.git.fetch();
          await this.git.pull();
        } catch (pullError) {
          logger.warn('Could not pull latest changes, using existing repository:', pullError);
        }
      } else {
        logger.info(`Cloning repository from ${repoUrl}`);
        await this.git.clone(repoUrl, this.repoPath);
        this.git = simpleGit(this.repoPath);
      }
      
      if (branch && branch !== 'main' && branch !== 'master') {
        await this.git.checkout(branch);
      }
      
      return this.repoPath;
    } catch (error) {
      logger.error('Failed to clone repository:', error);
      throw new AppError(`Failed to clone repository: ${error}`, 500);
    }
  }

  async getRepositoryInfo(repoUrl: string): Promise<RepositoryInfo> {
    try {
      const branches = await this.git.branchLocal();
      const currentBranch = branches.current;
      
      const log = await this.git.log(['--all', '--oneline']);
      const totalCommits = log.total;
      
      const authors = new Set<string>();
      const fullLog = await this.git.log(['--all']);
      fullLog.all.forEach(commit => {
        if (commit.author_email) {
          authors.add(commit.author_email);
        }
      });
      
      const firstCommit = await this.getFirstCommit();
      const lastCommit = await this.getLastCommit();
      
      return {
        url: repoUrl,
        name: this.extractRepoName(repoUrl),
        branch: currentBranch,
        totalCommits,
        authors,
        firstCommit,
        lastCommit,
      };
    } catch (error) {
      logger.error('Failed to get repository info:', error);
      throw new AppError(`Failed to get repository info: ${error}`, 500);
    }
  }

  async getCommitHistory(
    limit: number = 100,
    skip: number = 0,
    branch?: string
  ): Promise<CommitInfo[]> {
    try {
      const options = [
        `--skip=${skip}`,
        `--max-count=${limit}`,
      ];
      
      if (branch) {
        options.push(branch);
      }
      
      const log = await this.git.log(options);
      
      const commits: CommitInfo[] = [];
      
      for (const commit of log.all) {
        const commitInfo: CommitInfo = {
          ...commit,
          stats: {
            insertions: 0,
            deletions: 0,
            files: 0,
          },
          files: [],
          diff: '',
        };
        
        const diffSummary = await this.git.diffSummary([`${commit.hash}^`, commit.hash]).catch(() => null);
        
        if (diffSummary) {
          commitInfo.stats = {
            insertions: diffSummary.insertions,
            deletions: diffSummary.deletions,
            files: diffSummary.files.length,
          };
          
          commitInfo.files = diffSummary.files.map(file => ({
            path: file.file,
            additions: 'insertions' in file ? file.insertions : 0,
            deletions: 'deletions' in file ? file.deletions : 0,
            changes: ('insertions' in file ? file.insertions : 0) + ('deletions' in file ? file.deletions : 0),
            type: this.getFileChangeType(file),
          }));
        }
        
        commits.push(commitInfo);
      }
      
      return commits;
    } catch (error) {
      logger.error('Failed to get commit history:', error);
      throw new AppError(`Failed to get commit history: ${error}`, 500);
    }
  }

  async getCommitDetails(commitHash: string): Promise<CommitInfo> {
    try {
      const log = await this.git.log(['-1', commitHash]);
      const commit = log.latest;
      
      if (!commit) {
        throw new AppError('Commit not found', 404);
      }
      
      const diff = await this.git.diff([`${commitHash}^`, commitHash]);
      const diffSummary = await this.git.diffSummary([`${commitHash}^`, commitHash]);
      
      const commitInfo: CommitInfo = {
        ...commit,
        diff,
        stats: {
          insertions: diffSummary.insertions,
          deletions: diffSummary.deletions,
          files: diffSummary.files.length,
        },
        files: diffSummary.files.map(file => ({
          path: file.file,
          additions: 'insertions' in file ? file.insertions : 0,
          deletions: 'deletions' in file ? file.deletions : 0,
          changes: ('insertions' in file ? file.insertions : 0) + ('deletions' in file ? file.deletions : 0),
          type: this.getFileChangeType(file),
        })),
      };
      
      return commitInfo;
    } catch (error) {
      logger.error('Failed to get commit details:', error);
      throw new AppError(`Failed to get commit details: ${error}`, 500);
    }
  }

  async getFileDiff(commitHash: string, filePath: string): Promise<string> {
    try {
      const diff = await this.git.diff([`${commitHash}^`, commitHash, '--', filePath]);
      return diff;
    } catch (error) {
      logger.error('Failed to get file diff:', error);
      throw new AppError(`Failed to get file diff: ${error}`, 500);
    }
  }

  async getFileHistory(filePath: string, limit: number = 50): Promise<CommitInfo[]> {
    try {
      const log = await this.git.log([
        '--follow',
        `--max-count=${limit}`,
        '--',
        filePath,
      ]);
      
      return log.all as CommitInfo[];
    } catch (error) {
      logger.error('Failed to get file history:', error);
      throw new AppError(`Failed to get file history: ${error}`, 500);
    }
  }

  async getBranches(): Promise<string[]> {
    try {
      const branches = await this.git.branchLocal();
      return branches.all;
    } catch (error) {
      logger.error('Failed to get branches:', error);
      throw new AppError(`Failed to get branches: ${error}`, 500);
    }
  }

  async getTags(): Promise<string[]> {
    try {
      const tags = await this.git.tags();
      return tags.all;
    } catch (error) {
      logger.error('Failed to get tags:', error);
      throw new AppError(`Failed to get tags: ${error}`, 500);
    }
  }

  async getAuthors(): Promise<Map<string, number>> {
    try {
      const log = await this.git.log(['--all']);
      const authorCommits = new Map<string, number>();
      
      log.all.forEach(commit => {
        const author = commit.author_email || commit.author_name;
        if (author) {
          authorCommits.set(author, (authorCommits.get(author) || 0) + 1);
        }
      });
      
      return authorCommits;
    } catch (error) {
      logger.error('Failed to get authors:', error);
      throw new AppError(`Failed to get authors: ${error}`, 500);
    }
  }

  async getFileTree(commitHash?: string): Promise<any> {
    try {
      const ref = commitHash || 'HEAD';
      const tree = await this.git.raw(['ls-tree', '-r', '--name-only', ref]);
      
      const files = tree.split('\n').filter(Boolean);
      const fileTree: any = {};
      
      files.forEach(filePath => {
        const parts = filePath.split('/');
        let current = fileTree;
        
        parts.forEach((part, index) => {
          if (index === parts.length - 1) {
            current[part] = { type: 'file', path: filePath };
          } else {
            if (!current[part]) {
              current[part] = { type: 'directory', children: {} };
            }
            current = current[part].children;
          }
        });
      });
      
      return fileTree;
    } catch (error) {
      logger.error('Failed to get file tree:', error);
      throw new AppError(`Failed to get file tree: ${error}`, 500);
    }
  }

  private async getFirstCommit(): Promise<CommitInfo | undefined> {
    try {
      const log = await this.git.log(['--reverse', '--max-count=1']);
      return log.latest as CommitInfo;
    } catch (error) {
      logger.error('Failed to get first commit:', error);
      return undefined;
    }
  }

  private async getLastCommit(): Promise<CommitInfo | undefined> {
    try {
      const log = await this.git.log(['--max-count=1']);
      return log.latest as CommitInfo;
    } catch (error) {
      logger.error('Failed to get last commit:', error);
      return undefined;
    }
  }

  private extractRepoName(repoUrl: string): string {
    const match = repoUrl.match(/([^\/]+)\.git$/);
    if (match) {
      return match[1];
    }
    
    const parts = repoUrl.split('/');
    return parts[parts.length - 1] || 'unknown-repo';
  }

  private async checkRepoExists(repoPath: string): Promise<boolean> {
    try {
      await fs.access(repoPath);
      return true;
    } catch {
      return false;
    }
  }

  private getFileChangeType(file: any): 'added' | 'deleted' | 'modified' | 'renamed' {
    if (file.binary) return 'modified';
    const insertions = 'insertions' in file ? file.insertions : 0;
    const deletions = 'deletions' in file ? file.deletions : 0;
    if (insertions > 0 && deletions === 0 && !file.before) return 'added';
    if (deletions > 0 && insertions === 0 && !file.after) return 'deleted';
    if (file.before !== file.after) return 'renamed';
    return 'modified';
  }
}