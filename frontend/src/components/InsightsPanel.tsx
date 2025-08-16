import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Insights, Pattern } from '../types';

interface Props {
  repositoryId: string;
}

export const InsightsPanel: React.FC<Props> = ({ repositoryId }) => {
  const [insights, setInsights] = useState<Insights | null>(null);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [repositoryId]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const [insightsData, patternsData] = await Promise.all([
        api.getInsights(repositoryId),
        api.getPatterns(repositoryId),
      ]);
      setInsights(insightsData);
      setPatterns(patternsData);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-white/20 rounded w-1/4"></div>
          <div className="h-20 bg-white/20 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Patterns */}
      {patterns.length > 0 && (
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Detected Patterns</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patterns.map((pattern, index) => (
              <div key={index} className="bg-black/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-white">{pattern.name}</h4>
                  <span className="text-xs px-2 py-1 bg-purple-600/30 text-purple-300 rounded">
                    {(pattern.confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-300">{pattern.description}</p>
                <span className="text-xs text-gray-500 mt-2 inline-block">
                  Type: {pattern.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      {insights && (
        <>
          {/* Trends */}
          {insights.trends.length > 0 && (
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">📈 Trends</h3>
              <ul className="space-y-2">
                {insights.trends.map((trend, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-400 mr-2">•</span>
                    <span className="text-gray-300">{trend}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {insights.recommendations.length > 0 && (
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">💡 Recommendations</h3>
              <ul className="space-y-2">
                {insights.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-400 mr-2">✓</span>
                    <span className="text-gray-300">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Risks */}
          {insights.risks.length > 0 && (
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">⚠️ Potential Risks</h3>
              <ul className="space-y-2">
                {insights.risks.map((risk, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-yellow-400 mr-2">!</span>
                    <span className="text-gray-300">{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};