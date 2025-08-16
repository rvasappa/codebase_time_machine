import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { RepositoryInput } from './components/RepositoryInput';
import { CommitGraph3D } from './components/CommitGraph3D';
import { Timeline } from './components/Timeline';
import { CodeDiffViewer } from './components/CodeDiffViewer';
import { InsightsPanel } from './components/InsightsPanel';
import { QueryInterface } from './components/QueryInterface';
import { RepositoryStats } from './components/RepositoryStats';
import { api } from './services/api';
import { Repository, GraphData, CommitInfo } from './types';

function App() {
  const [repository, setRepository] = useState<Repository | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedCommit, setSelectedCommit] = useState<CommitInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState<'graph' | 'timeline' | 'insights'>('graph');

  const handleRepositorySubmit = async (url: string, branch?: string) => {
    setLoading(true);
    try {
      const repo = await api.cloneRepository(url, branch);
      setRepository(repo);
      
      // Start analysis
      await api.startAnalysis(repo.id);
      
      // Load graph data
      const graph = await api.getCommitGraph(repo.id);
      setGraphData(graph);
    } catch (error) {
      console.error('Failed to load repository:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommitSelect = async (commitId: string) => {
    if (!repository) return;
    
    try {
      const commit = await api.getCommitDetails(repository.id, commitId);
      setSelectedCommit(commit);
    } catch (error) {
      console.error('Failed to load commit details:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <Toaster position="top-right" />
      
      <header className="bg-black/30 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-bold text-white">
                Codebase Time Machine
              </h1>
              <span className="text-sm text-gray-400">
                Navigate through code evolution
              </span>
            </div>
            
            {repository && (
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveView('graph')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeView === 'graph'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  3D Graph
                </button>
                <button
                  onClick={() => setActiveView('timeline')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeView === 'timeline'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  Timeline
                </button>
                <button
                  onClick={() => setActiveView('insights')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeView === 'insights'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  Insights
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