import React from 'react';
import { Repository } from '../types';

interface Props {
  repository: Repository;
}

export const RepositoryStats: React.FC<Props> = ({ repository }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'analyzing':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 shadow-xl">
      <h3 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-4">📊 Repository Stats</h3>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-purple-300">Name:</span>
          <span className="text-white font-medium">{repository.name}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-purple-300">Branch:</span>
          <span className="text-white">{repository.defaultBranch}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-purple-300">Total Commits:</span>
          <span className="text-white">{repository.totalCommits.toLocaleString()}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-purple-300">Contributors:</span>
          <span className="text-white">{repository.totalAuthors}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-purple-300">Analysis Status:</span>
          <span className={`font-medium capitalize ${getStatusColor(repository.analysisStatus)}`}>
            {repository.analysisStatus}
          </span>
        </div>
        
        {repository.analysisStatus === 'analyzing' && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-purple-300">Progress</span>
              <span className="text-white">{repository.analysisProgress}%</span>
            </div>
            <div className="w-full bg-purple-900/50 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${repository.analysisProgress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};