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
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
      <h3 className="text-xl font-bold text-white mb-4">Ask About the Codebase</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the codebase evolution..."
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={3}
          disabled={loading}
        />
        
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Analyzing...' : 'Ask Question'}
        </button>
      </form>

      <div className="mt-4">
        <p className="text-xs text-gray-400 mb-2">Sample questions:</p>
        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((q, index) => (
            <button
              key={index}
              onClick={() => setQuestion(q)}
              className="text-xs px-2 py-1 bg-white/5 text-gray-300 rounded hover:bg-white/10 transition"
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