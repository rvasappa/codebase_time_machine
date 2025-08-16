import { Repository, GraphData, CommitInfo } from '../types';

export const demoRepository: Repository = {
  id: 'demo-1',
  url: 'https://github.com/demo/sample-repo.git',
  name: 'sample-repo',
  description: 'A demo repository for testing',
  defaultBranch: 'main',
  totalCommits: 1250,
  totalAuthors: 23,
  analysisStatus: 'completed',
  analysisProgress: 100,
  lastAnalyzed: new Date(),
};

export const demoGraphData: GraphData = {
  nodes: [
    {
      id: 'commit-1',
      label: 'Initial commit',
      type: 'commit',
      properties: { hash: 'abc123', message: 'Initial commit', author: 'John Doe', date: '2024-01-01' }
    },
    {
      id: 'commit-2',
      label: 'Add authentication',
      type: 'commit',
      properties: { hash: 'def456', message: 'Add authentication system', author: 'Jane Smith', date: '2024-01-05' }
    },
    {
      id: 'commit-3',
      label: 'Refactor database',
      type: 'commit',
      properties: { hash: 'ghi789', message: 'Refactor database layer', author: 'Bob Johnson', date: '2024-01-10' }
    },
    {
      id: 'john@example.com',
      label: 'John Doe',
      type: 'author',
      properties: { email: 'john@example.com', name: 'John Doe' }
    },
    {
      id: 'jane@example.com',
      label: 'Jane Smith',
      type: 'author',
      properties: { email: 'jane@example.com', name: 'Jane Smith' }
    },
    {
      id: 'bob@example.com',
      label: 'Bob Johnson',
      type: 'author',
      properties: { email: 'bob@example.com', name: 'Bob Johnson' }
    },
    {
      id: 'src/auth.js',
      label: 'auth.js',
      type: 'file',
      properties: { path: 'src/auth.js', name: 'auth.js' }
    },
    {
      id: 'src/database.js',
      label: 'database.js',
      type: 'file',
      properties: { path: 'src/database.js', name: 'database.js' }
    },
    {
      id: 'MVC',
      label: 'MVC Pattern',
      type: 'pattern',
      properties: { name: 'MVC', type: 'architectural' }
    }
  ],
  edges: [
    { source: 'john@example.com', target: 'commit-1', type: 'authored' },
    { source: 'jane@example.com', target: 'commit-2', type: 'authored' },
    { source: 'bob@example.com', target: 'commit-3', type: 'authored' },
    { source: 'commit-1', target: 'commit-2', type: 'parent_of' },
    { source: 'commit-2', target: 'commit-3', type: 'parent_of' },
    { source: 'commit-2', target: 'src/auth.js', type: 'changed' },
    { source: 'commit-3', target: 'src/database.js', type: 'changed' },
    { source: 'commit-2', target: 'MVC', type: 'implements' },
  ]
};

export const demoCommits: CommitInfo[] = [
  {
    hash: 'abc123def456',
    message: 'Initial commit - Project setup',
    author_name: 'John Doe',
    author_email: 'john@example.com',
    date: '2024-01-01T10:00:00Z',
    stats: {
      insertions: 150,
      deletions: 0,
      files: 5
    }
  },
  {
    hash: 'def456ghi789',
    message: 'Add authentication system with JWT',
    author_name: 'Jane Smith',
    author_email: 'jane@example.com',
    date: '2024-01-05T14:30:00Z',
    stats: {
      insertions: 320,
      deletions: 45,
      files: 8
    }
  },
  {
    hash: 'ghi789jkl012',
    message: 'Refactor database layer for better performance',
    author_name: 'Bob Johnson',
    author_email: 'bob@example.com',
    date: '2024-01-10T09:15:00Z',
    stats: {
      insertions: 280,
      deletions: 190,
      files: 12
    }
  },
  {
    hash: 'jkl012mno345',
    message: 'Implement caching strategy',
    author_name: 'Alice Brown',
    author_email: 'alice@example.com',
    date: '2024-01-15T16:45:00Z',
    stats: {
      insertions: 180,
      deletions: 30,
      files: 6
    }
  },
  {
    hash: 'mno345pqr678',
    message: 'Add comprehensive test suite',
    author_name: 'Charlie Wilson',
    author_email: 'charlie@example.com',
    date: '2024-01-20T11:20:00Z',
    stats: {
      insertions: 450,
      deletions: 0,
      files: 15
    }
  }
];