import React, { useState } from 'react';

interface Props {
  onSubmit: (url: string, branch?: string) => void;
  loading: boolean;
}

export const RepositoryInput: React.FC<Props> = ({ onSubmit, loading }) => {
  const [url, setUrl] = useState('');
  const [branch, setBranch] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim(), branch.trim() || undefined);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-8 shadow-2xl">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6">
        Analyze a Repository
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
            Repository URL
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/user/repo.git"
            className="w-full px-4 py-3 bg-white/80 border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all rounded-lg shadow-sm"
            required
            disabled={loading}
          />
        </div>
        
        <div>
          <label htmlFor="branch" className="block text-sm font-medium text-gray-700 mb-2">
            Branch (optional)
          </label>
          <input
            type="text"
            id="branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="main"
            className="w-full px-4 py-3 bg-white/80 border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all rounded-lg shadow-sm"
            disabled={loading}
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg shadow-lg transform hover:scale-[1.02]"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Repository...
            </span>
          ) : (
            'Start Analysis'
          )}
        </button>
      </form>
      
      <div className="relative mt-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500">or</span>
        </div>
      </div>
      
      <button
        onClick={() => onSubmit('demo://sample-repo', 'main')}
        className="w-full mt-4 py-3 px-6 bg-white border-2 border-dashed border-gray-300 text-gray-700 hover:border-indigo-400 hover:bg-indigo-50 transition-all rounded-lg font-medium"
        disabled={loading}
      >
        Try Demo Repository
      </button>
      
      <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl">
        <p className="text-sm text-indigo-700">
          <strong className="text-indigo-900">💡 Tip:</strong> Enter any public Git repository URL to explore its evolution through time.
          The analysis will build a semantic understanding of code changes and architectural decisions.
        </p>
      </div>
    </div>
  );
};