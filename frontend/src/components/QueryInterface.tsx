import React, { useState } from 'react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

interface Props {
  repositoryId: string;
}

export const QueryInterface: React.FC<Props> = ({ repositoryId }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    try {
      const response = await api.askQuestion(repositoryId, question);
      setAnswer(response);
    } catch (error) {
      toast.error('Failed to get answer');
      console.error('Query failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    "Why was this pattern introduced?",
    "How has authentication evolved?",
    "What are the main architectural decisions?",
    "Who owns the most critical files?"
  ];

  return (
    <div className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 shadow-xl">
      <h3 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-4">🤔 Ask About the Codebase</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the codebase evolution..."
          className="w-full px-4 py-3 bg-black/30 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all resize-none"
          rows={3}
          disabled={loading}
        />
        
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] shadow-lg shadow-purple-500/20"
        >
          {loading ? 'Analyzing...' : 'Ask Question'}
        </button>
      </form>

      <div className="mt-4">
        <p className="text-xs text-purple-300 mb-2">💡 Sample questions:</p>
        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((q, index) => (
            <button
              key={index}
              onClick={() => setQuestion(q)}
              className="text-xs px-3 py-1.5 bg-purple-900/30 text-purple-200 rounded-lg hover:bg-purple-800/40 transition-all border border-purple-500/20"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {answer && (
        <div className="mt-6 p-4 bg-black/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-2">Answer:</h4>
          <p className="text-white whitespace-pre-wrap">{answer}</p>
        </div>
      )}
    </div>
  );
};