import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export interface CodeAnalysis {
  summary: string;
  patterns: Pattern[];
  decisions: Decision[];
  complexity: ComplexityMetrics;
  suggestions?: string[];
  businessImpact?: string;
}

export interface Pattern {
  type: string;
  name: string;
  description: string;
  confidence: number;
  firstSeen?: string;
  examples?: string[];
}

export interface Decision {
  type: 'architectural' | 'technical' | 'business' | 'refactoring';
  description: string;
  rationale?: string;
  impact: 'high' | 'medium' | 'low';
  relatedFiles?: string[];
}

export interface ComplexityMetrics {
  cognitive: number;
  cyclomatic: number;
  linesOfCode: number;
  maintainabilityIndex?: number;
}

export interface CommitAnalysis {
  intent: string;
  category: string;
  impact: string;
  patterns: string[];
  relatedFeatures: string[];
  technicalDebt?: string;
}

export class SemanticAnalyzer {
  private anthropic: Anthropic;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new AppError('Anthropic API key not configured', 500);
    }
    
    this.anthropic = new Anthropic({
      apiKey,
    });
  }

  async analyzeCommit(
    diff: string,
    message: string,
    files: string[]
  ): Promise<CommitAnalysis> {
    try {
      const prompt = `Analyze this git commit and provide structured insights:

Commit Message: ${message}
Files Changed: ${files.join(', ')}
Diff (truncated if large):
${diff.substring(0, 10000)}

Provide analysis in the following JSON format:
{
  "intent": "Clear description of what this commit intended to achieve",
  "category": "One of: feature, bugfix, refactor, performance, security, documentation, test, build, style",
  "impact": "One of: breaking, major, minor, patch",
  "patterns": ["List of design patterns or coding patterns introduced/modified"],
  "relatedFeatures": ["Business features or user stories this relates to"],
  "technicalDebt": "Any technical debt introduced or resolved (optional)"
}`;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        try {
          const jsonMatch = content.text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          logger.error('Failed to parse Anthropic response:', parseError);
        }
      }

      return {
        intent: 'Unable to determine intent',
        category: 'unknown',
        impact: 'minor',
        patterns: [],
        relatedFeatures: [],
      };
    } catch (error) {
      logger.error('Failed to analyze commit:', error);
      throw new AppError(`Failed to analyze commit: ${error}`, 500);
    }
  }

  async analyzeCodeEvolution(
    codeHistory: Array<{ date: string; code: string; commit: string }>
  ): Promise<CodeAnalysis> {
    try {
      const prompt = `Analyze the evolution of this code over time and identify patterns, decisions, and trends:

${codeHistory.map(h => `
=== Commit: ${h.commit} | Date: ${h.date} ===
${h.code.substring(0, 3000)}
`).join('\n')}

Provide comprehensive analysis in JSON format:
{
  "summary": "Overall summary of how this code evolved",
  "patterns": [
    {
      "type": "design_pattern|anti_pattern|refactoring_pattern",
      "name": "Pattern name",
      "description": "Description of the pattern",
      "confidence": 0.0-1.0,
      "firstSeen": "commit hash where first observed"
    }
  ],
  "decisions": [
    {
      "type": "architectural|technical|business|refactoring",
      "description": "Description of the decision",
      "rationale": "Why this decision was likely made",
      "impact": "high|medium|low"
    }
  ],
  "complexity": {
    "cognitive": 0-100,
    "cyclomatic": 0-100,
    "linesOfCode": number,
    "maintainabilityIndex": 0-100
  },
  "suggestions": ["List of improvement suggestions"],
  "businessImpact": "Description of business impact"
}`;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 2000,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        try {
          const jsonMatch = content.text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          logger.error('Failed to parse evolution analysis:', parseError);
        }
      }

      return {
        summary: 'Unable to analyze code evolution',
        patterns: [],
        decisions: [],
        complexity: {
          cognitive: 0,
          cyclomatic: 0,
          linesOfCode: 0,
        },
      };
    } catch (error) {
      logger.error('Failed to analyze code evolution:', error);
      throw new AppError(`Failed to analyze code evolution: ${error}`, 500);
    }
  }

  async answerQuestion(
    question: string,
    context: {
      commits?: any[];
      files?: any[];
      patterns?: Pattern[];
    }
  ): Promise<string> {
    try {
      const contextStr = `
Repository Context:
- Total Commits: ${context.commits?.length || 0}
- Files Analyzed: ${context.files?.length || 0}
- Identified Patterns: ${context.patterns?.map(p => p.name).join(', ') || 'None'}

Recent Commits:
${context.commits?.slice(0, 10).map(c => `- ${c.hash}: ${c.message}`).join('\n') || 'No commits available'}
`;

      const prompt = `Based on the following repository context, answer this question about the codebase:

${contextStr}

Question: ${question}

Provide a detailed, informative answer based on the available context. If you need more specific information, indicate what additional data would be helpful.`;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1500,
        temperature: 0.5,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return content.text;
      }

      return 'Unable to generate answer';
    } catch (error) {
      logger.error('Failed to answer question:', error);
      throw new AppError(`Failed to answer question: ${error}`, 500);
    }
  }

  async identifyArchitecturalPatterns(
    fileStructure: any,
    sampleCode: Map<string, string>
  ): Promise<Pattern[]> {
    try {
      const samples = Array.from(sampleCode.entries())
        .slice(0, 5)
        .map(([file, code]) => `File: ${file}\n${code.substring(0, 1000)}`)
        .join('\n\n');

      const prompt = `Analyze this codebase structure and identify architectural patterns:

File Structure:
${JSON.stringify(fileStructure, null, 2).substring(0, 3000)}

Code Samples:
${samples}

Identify and list architectural and design patterns in JSON format:
[
  {
    "type": "architectural|design|organizational",
    "name": "Pattern name (e.g., MVC, Repository, Factory)",
    "description": "Brief description of how it's implemented",
    "confidence": 0.0-1.0,
    "examples": ["file1.ts", "file2.ts"]
  }
]`;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1500,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        try {
          const jsonMatch = content.text.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          logger.error('Failed to parse patterns:', parseError);
        }
      }

      return [];
    } catch (error) {
      logger.error('Failed to identify patterns:', error);
      throw new AppError(`Failed to identify patterns: ${error}`, 500);
    }
  }

  async generateInsights(
    repository: any,
    timeRange?: { start: Date; end: Date }
  ): Promise<{
    trends: string[];
    recommendations: string[];
    risks: string[];
  }> {
    try {
      const prompt = `Generate insights for this repository:

Repository: ${repository.name}
Time Period: ${timeRange ? `${timeRange.start} to ${timeRange.end}` : 'All time'}
Total Commits: ${repository.totalCommits}
Active Contributors: ${repository.authors?.size || 0}

Generate insights in JSON format:
{
  "trends": ["List of observed trends in the codebase"],
  "recommendations": ["Actionable recommendations for improvement"],
  "risks": ["Potential risks or concerns identified"]
}`;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        temperature: 0.5,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        try {
          const jsonMatch = content.text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
        } catch (parseError) {
          logger.error('Failed to parse insights:', parseError);
        }
      }

      return {
        trends: [],
        recommendations: [],
        risks: [],
      };
    } catch (error) {
      logger.error('Failed to generate insights:', error);
      throw new AppError(`Failed to generate insights: ${error}`, 500);
    }
  }
}