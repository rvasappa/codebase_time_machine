import axios from 'axios';
import { Repository, GraphData, CommitInfo, CommitAnalysis, Pattern, Insights } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Repository operations
  async cloneRepository(url: string, branch?: string): Promise<Repository> {
    const response = await apiClient.post('/repository/clone', { url, branch });
    return response.data.repository;
  },

  async getRepositories(): Promise<Repository[]> {
    const response = await apiClient.get('/repository');
    return response.data;
  },

  async getRepository(id: string): Promise<Repository> {
    const response = await apiClient.get(`/repository/${id}`);
    return response.data;
  },

  // Analysis operations
  async startAnalysis(repositoryId: string): Promise<void> {
    await apiClient.post(`/analysis/${repositoryId}/analyze`);
  },

  async getCommitAnalysis(repositoryId: string, commitHash: string): Promise<CommitAnalysis> {
    const response = await apiClient.get(`/analysis/${repositoryId}/commit/${commitHash}`);
    return response.data;
  },

  async getPatterns(repositoryId: string): Promise<Pattern[]> {
    const response = await apiClient.get(`/analysis/${repositoryId}/patterns`);
    return response.data;
  },

  async getInsights(repositoryId: string): Promise<Insights> {
    const response = await apiClient.get(`/analysis/${repositoryId}/insights`);
    return response.data;
  },

  // Graph operations
  async getCommitGraph(repositoryId: string, limit: number = 100): Promise<GraphData> {
    const response = await apiClient.get(`/graph/${repositoryId}/commit-graph`, {
      params: { limit },
    });
    return response.data;
  },

  async getFileEvolution(repositoryId: string, filePath: string): Promise<GraphData> {
    const response = await apiClient.get(`/graph/${repositoryId}/file-evolution/${filePath}`);
    return response.data;
  },

  async getCodeOwnership(repositoryId: string): Promise<any> {
    const response = await apiClient.get(`/graph/${repositoryId}/ownership`);
    return response.data;
  },

  async getComplexityTrends(repositoryId: string, filePath?: string): Promise<any> {
    const response = await apiClient.get(`/graph/${repositoryId}/complexity-trends`, {
      params: { filePath },
    });
    return response.data;
  },

  // Query operations
  async askQuestion(repositoryId: string, question: string): Promise<string> {
    const response = await apiClient.post(`/query/${repositoryId}/ask`, { question });
    return response.data.answer;
  },

  // Visualization operations
  async getTimeline(repositoryId: string): Promise<any[]> {
    const response = await apiClient.get(`/visualization/${repositoryId}/timeline`);
    return response.data;
  },

  async getHeatmap(repositoryId: string): Promise<any[]> {
    const response = await apiClient.get(`/visualization/${repositoryId}/heatmap`);
    return response.data;
  },

  // Repository details
  async getCommits(repositoryId: string, limit: number = 100, skip: number = 0): Promise<CommitInfo[]> {
    const response = await apiClient.get(`/repository/${repositoryId}/commits`, {
      params: { limit, skip },
    });
    return response.data;
  },

  async getCommitDetails(repositoryId: string, commitHash: string): Promise<CommitInfo> {
    const commits = await this.getCommits(repositoryId, 1000);
    return commits.find(c => c.hash === commitHash) || commits[0];
  },

  async getBranches(repositoryId: string): Promise<string[]> {
    const response = await apiClient.get(`/repository/${repositoryId}/branches`);
    return response.data;
  },

  async getAuthors(repositoryId: string): Promise<any[]> {
    const response = await apiClient.get(`/repository/${repositoryId}/authors`);
    return response.data;
  },
};