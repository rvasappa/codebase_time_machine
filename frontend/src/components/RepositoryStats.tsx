import React from 'react';
import { Repository } from '../types';

interface Props {
  repository: Repository;
}

export const RepositoryStats: React.FC<Props> = ({ repository }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'analyzing':
        return 'text-yellow-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 shadow-xl">
      <h3 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">📊 Repository Stats</h3>
      
      <div className="space-y-3">
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 font-medium">Name:</span>
          <span className="text-gray-900 font-semibold">{repository.name}</span>
        </div>
        
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 font-medium">Branch:</span>
          <span className="text-gray-900 font-semibold">{repository.defaultBranch}</span>
        </div>
        
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 font-medium">Total Commits:</span>
          <span className="text-gray-900 font-semibold">{repository.totalCommits.toLocaleString()}</span>
        </div>
        
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 font-medium">Contributors:</span>
          <span className="text-gray-900 font-semibold">{repository.totalAuthors}</span>
        </div>
        
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 font-medium">Analysis Status:</span>
          <span className={`font-medium capitalize ${getStatusColor(repository.analysisStatus)}`}>
            {repository.analysisStatus}
          </span>
        </div>
        
        {repository.analysisStatus === 'analyzing' && (
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Progress</span>
              <span className="text-gray-900">{repository.analysisProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${repository.analysisProgress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};