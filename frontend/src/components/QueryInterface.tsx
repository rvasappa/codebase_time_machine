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
      // For demo mode, provide a sample answer
      if (repositoryId === 'demo-1') {
        setTimeout(() => {
          setAnswer(`Based on the repository analysis, ${question.toLowerCase().includes('pattern') ? 
            'the MVC pattern was introduced early in the project to provide clear separation of concerns between the model, view, and controller layers.' :
            question.toLowerCase().includes('auth') ? 
            'authentication evolved from a simple session-based system to a more robust JWT-based authentication with refresh tokens and role-based access control.' :
            'this repository shows a clear evolution from a monolithic architecture to a more modular, service-oriented design with improved code organization and testing.'}`);
          setLoading(false);
        }, 1000);
        return;
      }
      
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
    <div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-6 shadow-xl">
      <h3 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">Ask About the Codebase</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the codebase evolution..."
          className="w-full px-4 py-3 bg-white/80 border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none text-sm rounded-lg shadow-sm"
          rows={3}
          disabled={loading}
        />
        
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="w-full py-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg shadow-lg transform hover:scale-[1.02]"
        >
          {loading ? 'Analyzing...' : 'Ask Question'}
        </button>
      </form>

      <div className="mt-4">
        <p className="text-sm text-gray-600 mb-3 font-medium">Sample questions:</p>
        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((q, index) => (
            <button
              key={index}
              onClick={() => setQuestion(q)}
              className="text-xs px-3 py-2 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 hover:from-indigo-50 hover:to-purple-50 hover:text-indigo-700 transition-all rounded-lg border border-gray-200 font-medium"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {answer && (
        <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl">
          <h4 className="text-sm font-bold text-indigo-700 mb-2">🤖 AI Response:</h4>
          <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
};