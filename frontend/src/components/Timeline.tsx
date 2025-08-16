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
      <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-white/20 rounded w-1/4"></div>
          <div className="h-32 bg-white/20 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-900/90 to-purple-900/30 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/20 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">⏱️ Repository Timeline</h3>
        <div className="text-sm text-purple-300">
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
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 transform -translate-y-1/2"></div>
            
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
                      className={`relative w-4 h-4 rounded-full border-2 ${
                        isSelected
                          ? 'bg-blue-500 border-blue-300 shadow-lg shadow-blue-500/50'
                          : 'bg-white border-gray-300'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping"></div>
                      )}
                    </div>
                    
                    {/* Commit info card */}
                    <div
                      className={`absolute ${
                        offset > 0 ? 'top-8' : 'bottom-8'
                      } bg-black/80 backdrop-blur-sm rounded-lg p-3 w-48 transition-all duration-300 ${
                        isSelected ? 'opacity-100 shadow-xl' : 'opacity-80'
                      }`}
                    >
                      <div className="text-xs text-gray-400 mb-1">
                        {format(new Date(commit.date), 'MMM d, yyyy HH:mm')}
                      </div>
                      <div className="text-sm text-white font-medium mb-1 line-clamp-2">
                        {commit.message}
                      </div>
                      <div className="text-xs text-blue-300">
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
          className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
          disabled={selectedIndex === 0}
        >
          ←
        </button>
        <button
          onClick={() => handleCommitClick(commits[Math.min(commits.length - 1, selectedIndex + 1)], Math.min(commits.length - 1, selectedIndex + 1))}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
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