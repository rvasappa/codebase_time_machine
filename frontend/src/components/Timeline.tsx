import React, { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { api } from '../services/api';

interface TimelineCommit {
  id: string;
  date: string;
  message: string;
  author: string;
  stats?: {
    insertions: number;
    deletions: number;
    files: number;
  };
}

interface Props {
  repositoryId: string;
  onCommitSelect: (commitId: string) => void;
}

export const Timeline: React.FC<Props> = ({ repositoryId, onCommitSelect }) => {
  const [commits, setCommits] = useState<TimelineCommit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTimeline();
  }, [repositoryId]);

  const loadTimeline = async () => {
    setLoading(true);
    try {
      const data = await api.getTimeline(repositoryId);
      setCommits(data);
    } catch (error) {
      console.error('Failed to load timeline:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommitClick = (commit: TimelineCommit, index: number) => {
    setSelectedIndex(index);
    onCommitSelect(commit.id);
  };

  const handleKeyNavigation = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && selectedIndex > 0) {
      const newIndex = selectedIndex - 1;
      setSelectedIndex(newIndex);
      onCommitSelect(commits[newIndex].id);
    } else if (e.key === 'ArrowRight' && selectedIndex < commits.length - 1) {
      const newIndex = selectedIndex + 1;
      setSelectedIndex(newIndex);
      onCommitSelect(commits[newIndex].id);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyNavigation);
    return () => window.removeEventListener('keydown', handleKeyNavigation);
  }, [selectedIndex, commits]);

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200/50 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">⏱️ Repository Timeline</h3>
        <div className="text-sm text-gray-600 font-medium">
          {commits.length} commits • Use arrow keys to navigate
        </div>
      </div>

      <div className="relative">
        <div 
          ref={timelineRef}
          className="overflow-x-auto pb-4"
          style={{ scrollBehavior: 'smooth' }}
        >
          <div className="relative min-w-max">
            {/* Timeline line */}
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 transform -translate-y-1/2 rounded-full"></div>
            
            {/* Commits */}
            <div className="relative flex items-center" style={{ minHeight: '200px' }}>
              {commits.map((commit, index) => {
                const isSelected = index === selectedIndex;
                const offset = index % 2 === 0 ? -100 : 100;
                
                return (
                  <div
                    key={commit.id}
                    className={`relative flex flex-col items-center mx-4 cursor-pointer transition-all duration-300 ${
                      isSelected ? 'scale-110' : 'hover:scale-105'
                    }`}
                    style={{
                      transform: `translateY(${offset}px)`,
                      minWidth: '150px',
                    }}
                    onClick={() => handleCommitClick(commit, index)}
                  >
                    {/* Connecting line */}
                    <div 
                      className={`absolute w-0.5 bg-gray-500 ${
                        offset > 0 ? 'bottom-full' : 'top-full'
                      }`}
                      style={{ height: '100px' }}
                    ></div>
                    
                    {/* Commit node */}
                    <div
                      className={`relative w-5 h-5 rounded-full border-2 transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 border-white shadow-lg shadow-purple-500/50'
                          : 'bg-white border-indigo-300 hover:border-indigo-500'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-ping"></div>
                      )}
                    </div>
                    
                    {/* Commit info card */}
                    <div
                      className={`absolute ${
                        offset > 0 ? 'top-8' : 'bottom-8'
                      } bg-white backdrop-blur-sm rounded-xl p-4 w-52 transition-all duration-300 border ${
                        isSelected ? 'opacity-100 shadow-2xl border-indigo-200 scale-105' : 'opacity-90 shadow-lg border-gray-200'
                      }`}
                    >
                      <div className="text-xs text-gray-500 mb-1 font-medium">
                        {format(new Date(commit.date), 'MMM d, yyyy HH:mm')}
                      </div>
                      <div className="text-sm text-gray-900 font-semibold mb-1 line-clamp-2">
                        {commit.message}
                      </div>
                      <div className="text-xs text-indigo-600 font-medium">
                        {commit.author}
                      </div>
                      {commit.stats && (
                        <div className="flex items-center space-x-2 mt-2 text-xs">
                          <span className="text-green-400">+{commit.stats.insertions}</span>
                          <span className="text-red-400">-{commit.stats.deletions}</span>
                          <span className="text-gray-400">{commit.stats.files} files</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Navigation buttons */}
        <button
          onClick={() => handleCommitClick(commits[Math.max(0, selectedIndex - 1)], Math.max(0, selectedIndex - 1))}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white/90 text-indigo-600 p-3 rounded-full hover:bg-white shadow-lg transition hover:scale-110"
          disabled={selectedIndex === 0}
        >
          ←
        </button>
        <button
          onClick={() => handleCommitClick(commits[Math.min(commits.length - 1, selectedIndex + 1)], Math.min(commits.length - 1, selectedIndex + 1))}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white/90 text-indigo-600 p-3 rounded-full hover:bg-white shadow-lg transition hover:scale-110"
          disabled={selectedIndex === commits.length - 1}
        >
          →
        </button>
      </div>

      {/* Timeline scrubber */}
      <div className="mt-6">
        <input
          type="range"
          min="0"
          max={commits.length - 1}
          value={selectedIndex}
          onChange={(e) => {
            const index = parseInt(e.target.value);
            setSelectedIndex(index);
            onCommitSelect(commits[index].id);
          }}
          className="w-full"
        />
      </div>
    </div>
  );
};