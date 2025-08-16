import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { RepositoryInput } from './components/RepositoryInput';
import { CommitGraph3D } from './components/CommitGraph3D';
import { Timeline } from './components/Timeline';
import { CodeDiffViewer } from './components/CodeDiffViewer';
import { InsightsPanel } from './components/InsightsPanel';
import { QueryInterface } from './components/QueryInterface';
import { RepositoryStats } from './components/RepositoryStats';
import { api } from './services/api';
import { Repository, GraphData, CommitInfo } from './types';
import { demoRepository, demoGraphData, demoCommits } from './utils/demoData';

function App() {
  const [repository, setRepository] = useState<Repository | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedCommit, setSelectedCommit] = useState<CommitInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState<'graph' | 'timeline' | 'insights'>('graph');

  const handleRepositorySubmit = async (url: string, branch?: string) => {
    // Check if it's demo mode
    if (url === 'demo://sample-repo') {
      setLoading(true);
      toast.success('Loading demo repository...');
      
      // Simulate loading delay
      setTimeout(() => {
        setRepository(demoRepository);
        setGraphData(demoGraphData);
        setLoading(false);
        toast.success('Demo repository loaded successfully!');
      }, 1500);
      return;
    }
    
    setLoading(true);
    try {
      const repo = await api.cloneRepository(url, branch);
      setRepository(repo);
      
      // Start analysis
      await api.startAnalysis(repo.id);
      
      // Load graph data
      const graph = await api.getCommitGraph(repo.id);
      setGraphData(graph);
      toast.success('Repository loaded successfully!');
    } catch (error) {
      console.error('Failed to load repository:', error);
      toast.error('Failed to load repository. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCommitSelect = async (commitId: string) => {
    if (!repository) return;
    
    // For demo mode, use demo commits
    if (repository.id === 'demo-1') {
      const commit = demoCommits.find(c => c.hash.includes(commitId)) || demoCommits[0];
      setSelectedCommit(commit);
      return;
    }
    
    try {
      const commit = await api.getCommitDetails(repository.id, commitId);
      setSelectedCommit(commit);
    } catch (error) {
      console.error('Failed to load commit details:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      <Toaster position="top-right" />
      
      <header className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-xl border-b border-purple-500/20 shadow-2xl">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                Codebase Time Machine
              </h1>
              <span className="text-sm text-purple-300">
                Navigate through code evolution
              </span>
            </div>
            
            {repository && (
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveView('graph')}
                  className={`px-5 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 ${
                    activeView === 'graph'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-white/10 text-purple-200 hover:bg-white/20 border border-purple-500/30'
                  }`}
                >
                  🌐 3D Graph
                </button>
                <button
                  onClick={() => setActiveView('timeline')}
                  className={`px-5 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 ${
                    activeView === 'timeline'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-white/10 text-purple-200 hover:bg-white/20 border border-purple-500/30'
                  }`}
                >
                  ⏱️ Timeline
                </button>
                <button
                  onClick={() => setActiveView('insights')}
                  className={`px-5 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 ${
                    activeView === 'insights'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-white/10 text-purple-200 hover:bg-white/20 border border-purple-500/30'
                  }`}
                >
                  💡 Insights
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!repository ? (
          <div className="max-w-2xl mx-auto">
            <RepositoryInput onSubmit={handleRepositorySubmit} loading={loading} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              {activeView === 'graph' && graphData && (
                <CommitGraph3D
                  data={graphData}
                  onNodeClick={handleCommitSelect}
                />
              )}
              
              {activeView === 'timeline' && (
                <Timeline
                  repositoryId={repository.id}
                  onCommitSelect={handleCommitSelect}
                />
              )}
              
              {activeView === 'insights' && (
                <InsightsPanel repositoryId={repository.id} />
              )}
              
              {selectedCommit && (
                <div className="mt-6">
                  <CodeDiffViewer commit={selectedCommit} />
                </div>
              )}
            </div>
            
            <div className="space-y-6">
              <RepositoryStats repository={repository} />
              <QueryInterface repositoryId={repository.id} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;