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
    <div className="bg-gradient-to-br from-purple-900/30 to-pink-900/30 backdrop-blur-xl rounded-3xl p-10 shadow-2xl border border-purple-500/20">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-8">
        🚀 Analyze a Repository
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-purple-200 mb-2">
            Repository URL
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/user/repo.git"
            className="w-full px-5 py-4 bg-black/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all"
            required
            disabled={loading}
          />
        </div>
        
        <div>
          <label htmlFor="branch" className="block text-sm font-semibold text-purple-200 mb-2">
            Branch (optional)
          </label>
          <input
            type="text"
            id="branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="main"
            className="w-full px-5 py-4 bg-black/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all"
            disabled={loading}
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-size-200 bg-pos-0 hover:bg-pos-100 text-white font-bold text-lg rounded-xl shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-500 transform hover:scale-[1.02]"
          style={{ backgroundSize: '200% 100%', backgroundPosition: '0% 50%', transition: 'all 0.5s' }}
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
            '✨ Start Time Travel'
          )}
        </button>
      </form>
      
      <div className="relative mt-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-purple-500/20"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-transparent text-purple-300">or</span>
        </div>
      </div>
      
      <button
        onClick={() => onSubmit('demo://sample-repo', 'main')}
        className="w-full mt-6 py-3 px-6 bg-gradient-to-r from-cyan-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
        disabled={loading}
      >
        🎮 Try Demo Repository
      </button>
      
      <div className="mt-8 p-5 bg-gradient-to-r from-purple-900/20 to-pink-900/20 rounded-xl border border-purple-500/20">
        <p className="text-sm text-purple-200">
          <strong className="text-purple-300">💡 Tip:</strong> Enter any public Git repository URL to explore its evolution through time.
          The analysis will build a semantic understanding of code changes and architectural decisions.
        </p>
      </div>
    </div>
  );
};