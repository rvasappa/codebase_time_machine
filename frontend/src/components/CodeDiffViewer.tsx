import React from 'react';
import { CommitInfo } from '../types';

interface Props {
  commit: CommitInfo;
}

export const CodeDiffViewer: React.FC<Props> = ({ commit }) => {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">Commit Details</h3>
        <span className="text-sm text-gray-400 font-mono">{commit.hash.substring(0, 8)}</span>
      </div>
      
      <div className="space-y-4">
        <div>
          <p className="text-white font-medium">{commit.message}</p>
          <p className="text-sm text-gray-400 mt-1">
            by {commit.author_name} on {new Date(commit.date).toLocaleString()}
          </p>
        </div>
        
        {commit.stats && (
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-green-400">+{commit.stats.insertions} additions</span>
            <span className="text-red-400">-{commit.stats.deletions} deletions</span>
            <span className="text-blue-400">{commit.stats.files} files changed</span>
          </div>
        )}
        
        {commit.files && commit.files.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Changed Files:</h4>
            <div className="space-y-1">
              {commit.files.map((file, index) => (
                <div key={index} className="flex items-center justify-between text-sm bg-black/30 rounded px-3 py-2">
                  <span className="text-gray-300 font-mono">{file.path}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-400">+{file.additions}</span>
                    <span className="text-red-400">-{file.deletions}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};