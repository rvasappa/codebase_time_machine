import { getSession } from '../config/neo4j';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { CommitInfo, FileChange } from './gitAnalyzer';
import { Pattern, Decision, CommitAnalysis } from './semanticAnalyzer';

export interface GraphNode {
  id: string;
  label: string;
  type: 'commit' | 'file' | 'author' | 'pattern' | 'feature';
  properties: Record<string, any>;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
  properties?: Record<string, any>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export class GraphService {
  async createRepository(repoUrl: string, name: string): Promise<string> {
    const session = getSession();
    try {
      const result = await session.run(
        `MERGE (r:Repository {url: $url})
         SET r.name = $name, r.createdAt = datetime(), r.lastUpdated = datetime()
         RETURN r.url as id`,
        { url: repoUrl, name }
      );
      
      return result.records[0].get('id');
    } catch (error) {
      logger.error('Failed to create repository node:', error);
      throw new AppError('Failed to create repository in graph', 500);
    } finally {
      await session.close();
    }
  }

  async addCommit(
    commit: CommitInfo,
    repoUrl: string,
    analysis?: CommitAnalysis
  ): Promise<void> {
    const session = getSession();
    try {
      await session.run(
        `MATCH (r:Repository {url: $repoUrl})
         MERGE (c:Commit {hash: $hash})
         SET c.message = $message,
             c.timestamp = datetime($date),
             c.author = $author,
             c.authorEmail = $authorEmail,
             c.intent = $intent,
             c.category = $category,
             c.impact = $impact
         MERGE (r)-[:HAS_COMMIT]->(c)
         MERGE (a:Author {email: $authorEmail})
         SET a.name = $author
         MERGE (a)-[:AUTHORED]->(c)`,
        {
          repoUrl,
          hash: commit.hash,
          message: commit.message,
          date: commit.date,
          author: commit.author_name,
          authorEmail: commit.author_email,
          intent: analysis?.intent || '',
          category: analysis?.category || 'unknown',
          impact: analysis?.impact || 'minor',
        }
      );

      if (commit.files) {
        for (const file of commit.files) {
          await this.addFileChange(commit.hash, file);
        }
      }

      if (analysis?.patterns && analysis.patterns.length > 0) {
        for (const pattern of analysis.patterns) {
          await this.linkCommitToPattern(commit.hash, pattern);
        }
      }

      if (analysis?.relatedFeatures && analysis.relatedFeatures.length > 0) {
        for (const feature of analysis.relatedFeatures) {
          await this.linkCommitToFeature(commit.hash, feature);
        }
      }
    } catch (error) {
      logger.error('Failed to add commit to graph:', error);
      throw new AppError('Failed to add commit to graph', 500);
    } finally {
      await session.close();
    }
  }

  async addFileChange(commitHash: string, file: FileChange): Promise<void> {
    const session = getSession();
    try {
      await session.run(
        `MATCH (c:Commit {hash: $commitHash})
         MERGE (f:File {path: $path})
         SET f.name = $name,
             f.extension = $extension,
             f.lastModified = datetime()
         MERGE (c)-[ch:CHANGED {
           additions: $additions,
           deletions: $deletions,
           changeType: $type
         }]->(f)`,
        {
          commitHash,
          path: file.path,
          name: file.path.split('/').pop() || file.path,
          extension: file.path.split('.').pop() || '',
          additions: file.additions,
          deletions: file.deletions,
          type: file.type,
        }
      );
    } catch (error) {
      logger.error('Failed to add file change:', error);
    } finally {
      await session.close();
    }
  }

  async linkCommitToPattern(commitHash: string, patternName: string): Promise<void> {
    const session = getSession();
    try {
      await session.run(
        `MATCH (c:Commit {hash: $commitHash})
         MERGE (p:Pattern {name: $pattern})
         MERGE (c)-[:IMPLEMENTS]->(p)`,
        { commitHash, pattern: patternName }
      );
    } catch (error) {
      logger.error('Failed to link commit to pattern:', error);
    } finally {
      await session.close();
    }
  }

  async linkCommitToFeature(commitHash: string, featureName: string): Promise<void> {
    const session = getSession();
    try {
      await session.run(
        `MATCH (c:Commit {hash: $commitHash})
         MERGE (f:Feature {name: $feature})
         MERGE (c)-[:IMPLEMENTS_FEATURE]->(f)`,
        { commitHash, feature: featureName }
      );
    } catch (error) {
      logger.error('Failed to link commit to feature:', error);
    } finally {
      await session.close();
    }
  }

  async addPattern(pattern: Pattern, fileExamples?: string[]): Promise<void> {
    const session = getSession();
    try {
      await session.run(
        `MERGE (p:Pattern {name: $name})
         SET p.type = $type,
             p.description = $description,
             p.confidence = $confidence,
             p.firstSeen = $firstSeen`,
        {
          name: pattern.name,
          type: pattern.type,
          description: pattern.description,
          confidence: pattern.confidence,
          firstSeen: pattern.firstSeen || '',
        }
      );

      if (fileExamples) {
        for (const filePath of fileExamples) {
          await session.run(
            `MATCH (p:Pattern {name: $name})
             MERGE (f:File {path: $path})
             MERGE (f)-[:USES_PATTERN]->(p)`,
            { name: pattern.name, path: filePath }
          );
        }
      }
    } catch (error) {
      logger.error('Failed to add pattern:', error);
      throw new AppError('Failed to add pattern to graph', 500);
    } finally {
      await session.close();
    }
  }

  async addDecision(decision: Decision, commitHash?: string): Promise<void> {
    const session = getSession();
    try {
      const decisionId = `decision-${Date.now()}`;
      
      await session.run(
        `CREATE (d:Decision {
           id: $id,
           type: $type,
           description: $description,
           rationale: $rationale,
           impact: $impact,
           createdAt: datetime()
         })`,
        {
          id: decisionId,
          type: decision.type,
          description: decision.description,
          rationale: decision.rationale || '',
          impact: decision.impact,
        }
      );

      if (commitHash) {
        await session.run(
          `MATCH (c:Commit {hash: $hash}), (d:Decision {id: $id})
           MERGE (c)-[:RESULTED_IN]->(d)`,
          { hash: commitHash, id: decisionId }
        );
      }

      if (decision.relatedFiles) {
        for (const filePath of decision.relatedFiles) {
          await session.run(
            `MATCH (d:Decision {id: $id})
             MERGE (f:File {path: $path})
             MERGE (d)-[:AFFECTS]->(f)`,
            { id: decisionId, path: filePath }
          );
        }
      }
    } catch (error) {
      logger.error('Failed to add decision:', error);
      throw new AppError('Failed to add decision to graph', 500);
    } finally {
      await session.close();
    }
  }

  async getCommitGraph(
    repoUrl: string,
    limit: number = 100
  ): Promise<GraphData> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (r:Repository {url: $repoUrl})-[:HAS_COMMIT]->(c:Commit)
         OPTIONAL MATCH (c)<-[:AUTHORED]-(a:Author)
         OPTIONAL MATCH (c)-[:CHANGED]->(f:File)
         WITH c, a, collect(DISTINCT f) as files
         ORDER BY c.timestamp DESC
         LIMIT $limit
         RETURN c, a, files`,
        { repoUrl, limit }
      );

      const nodes: GraphNode[] = [];
      const edges: GraphEdge[] = [];
      const nodeSet = new Set<string>();

      result.records.forEach(record => {
        const commit = record.get('c');
        const author = record.get('a');
        const files = record.get('files');

        if (!nodeSet.has(commit.properties.hash)) {
          nodes.push({
            id: commit.properties.hash,
            label: commit.properties.message.substring(0, 50),
            type: 'commit',
            properties: commit.properties,
          });
          nodeSet.add(commit.properties.hash);
        }

        if (author && !nodeSet.has(author.properties.email)) {
          nodes.push({
            id: author.properties.email,
            label: author.properties.name,
            type: 'author',
            properties: author.properties,
          });
          nodeSet.add(author.properties.email);

          edges.push({
            source: author.properties.email,
            target: commit.properties.hash,
            type: 'authored',
          });
        }

        files.forEach((file: any) => {
          if (file && !nodeSet.has(file.properties.path)) {
            nodes.push({
              id: file.properties.path,
              label: file.properties.name,
              type: 'file',
              properties: file.properties,
            });
            nodeSet.add(file.properties.path);
          }

          if (file) {
            edges.push({
              source: commit.properties.hash,
              target: file.properties.path,
              type: 'changed',
            });
          }
        });
      });

      const parentResult = await session.run(
        `MATCH (r:Repository {url: $repoUrl})-[:HAS_COMMIT]->(c:Commit)
         OPTIONAL MATCH (c)-[:PARENT_OF]->(child:Commit)
         WHERE child IS NOT NULL
         RETURN c.hash as parent, child.hash as child
         LIMIT $limit`,
        { repoUrl, limit: limit * 2 }
      );

      parentResult.records.forEach(record => {
        const parent = record.get('parent');
        const child = record.get('child');
        
        if (parent && child) {
          edges.push({
            source: parent,
            target: child,
            type: 'parent_of',
          });
        }
      });

      return { nodes, edges };
    } catch (error) {
      logger.error('Failed to get commit graph:', error);
      throw new AppError('Failed to get commit graph', 500);
    } finally {
      await session.close();
    }
  }

  async getFileEvolution(filePath: string): Promise<GraphData> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (f:File {path: $path})<-[ch:CHANGED]-(c:Commit)
         OPTIONAL MATCH (c)<-[:AUTHORED]-(a:Author)
         OPTIONAL MATCH (c)-[:IMPLEMENTS]->(p:Pattern)
         RETURN c, ch, a, collect(DISTINCT p) as patterns
         ORDER BY c.timestamp`,
        { path: filePath }
      );

      const nodes: GraphNode[] = [];
      const edges: GraphEdge[] = [];

      nodes.push({
        id: filePath,
        label: filePath.split('/').pop() || filePath,
        type: 'file',
        properties: { path: filePath },
      });

      result.records.forEach(record => {
        const commit = record.get('c');
        const change = record.get('ch');
        const author = record.get('a');
        const patterns = record.get('patterns');

        nodes.push({
          id: commit.properties.hash,
          label: commit.properties.message.substring(0, 50),
          type: 'commit',
          properties: commit.properties,
        });

        edges.push({
          source: commit.properties.hash,
          target: filePath,
          type: 'changed',
          properties: change.properties,
        });

        if (author) {
          nodes.push({
            id: author.properties.email,
            label: author.properties.name,
            type: 'author',
            properties: author.properties,
          });

          edges.push({
            source: author.properties.email,
            target: commit.properties.hash,
            type: 'authored',
          });
        }

        patterns.forEach((pattern: any) => {
          if (pattern) {
            nodes.push({
              id: pattern.properties.name,
              label: pattern.properties.name,
              type: 'pattern',
              properties: pattern.properties,
            });

            edges.push({
              source: commit.properties.hash,
              target: pattern.properties.name,
              type: 'implements',
            });
          }
        });
      });

      return { nodes, edges };
    } catch (error) {
      logger.error('Failed to get file evolution:', error);
      throw new AppError('Failed to get file evolution', 500);
    } finally {
      await session.close();
    }
  }

  async getPatternEvolution(patternName: string): Promise<GraphData> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (p:Pattern {name: $name})<-[:IMPLEMENTS]-(c:Commit)
         OPTIONAL MATCH (c)-[:CHANGED]->(f:File)
         OPTIONAL MATCH (c)<-[:AUTHORED]-(a:Author)
         RETURN c, collect(DISTINCT f) as files, a
         ORDER BY c.timestamp`,
        { name: patternName }
      );

      const nodes: GraphNode[] = [];
      const edges: GraphEdge[] = [];

      nodes.push({
        id: patternName,
        label: patternName,
        type: 'pattern',
        properties: { name: patternName },
      });

      result.records.forEach(record => {
        const commit = record.get('c');
        const files = record.get('files');
        const author = record.get('a');

        nodes.push({
          id: commit.properties.hash,
          label: commit.properties.message.substring(0, 50),
          type: 'commit',
          properties: commit.properties,
        });

        edges.push({
          source: commit.properties.hash,
          target: patternName,
          type: 'implements',
        });

        files.forEach((file: any) => {
          if (file) {
            nodes.push({
              id: file.properties.path,
              label: file.properties.name,
              type: 'file',
              properties: file.properties,
            });

            edges.push({
              source: commit.properties.hash,
              target: file.properties.path,
              type: 'changed',
            });
          }
        });

        if (author) {
          nodes.push({
            id: author.properties.email,
            label: author.properties.name,
            type: 'author',
            properties: author.properties,
          });

          edges.push({
            source: author.properties.email,
            target: commit.properties.hash,
            type: 'authored',
          });
        }
      });

      return { nodes, edges };
    } catch (error) {
      logger.error('Failed to get pattern evolution:', error);
      throw new AppError('Failed to get pattern evolution', 500);
    } finally {
      await session.close();
    }
  }

  async getCodeOwnership(): Promise<any> {
    const session = getSession();
    try {
      const result = await session.run(
        `MATCH (a:Author)-[:AUTHORED]->(c:Commit)-[:CHANGED]->(f:File)
         WITH a, f, count(c) as commits
         RETURN a.name as author, a.email as email, 
                collect({file: f.path, commits: commits}) as files
         ORDER BY size(files) DESC`
      );

      return result.records.map(record => ({
        author: record.get('author'),
        email: record.get('email'),
        files: record.get('files'),
      }));
    } catch (error) {
      logger.error('Failed to get code ownership:', error);
      throw new AppError('Failed to get code ownership', 500);
    } finally {
      await session.close();
    }
  }

  async getComplexityTrends(filePath?: string): Promise<any> {
    const session = getSession();
    try {
      const query = filePath
        ? `MATCH (c:Commit)-[ch:CHANGED]->(f:File {path: $path})
           RETURN c.timestamp as date, 
                  ch.additions as additions,
                  ch.deletions as deletions,
                  ch.additions - ch.deletions as netChange
           ORDER BY c.timestamp`
        : `MATCH (c:Commit)-[ch:CHANGED]->(f:File)
           WITH c.timestamp as date, 
                sum(ch.additions) as additions,
                sum(ch.deletions) as deletions
           RETURN date, additions, deletions, additions - deletions as netChange
           ORDER BY date`;

      const params = filePath ? { path: filePath } : {};
      const result = await session.run(query, params);

      return result.records.map(record => ({
        date: record.get('date'),
        additions: record.get('additions'),
        deletions: record.get('deletions'),
        netChange: record.get('netChange'),
      }));
    } catch (error) {
      logger.error('Failed to get complexity trends:', error);
      throw new AppError('Failed to get complexity trends', 500);
    } finally {
      await session.close();
    }
  }
}