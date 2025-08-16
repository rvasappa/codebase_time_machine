import neo4j, { Driver, Session } from 'neo4j-driver';
import { logger } from '../utils/logger';

let driver: Driver;

export const connectNeo4j = async (): Promise<void> => {
  try {
    const uri = process.env.NEO4J_URI || 'neo4j://localhost:7687';
    const user = process.env.NEO4J_USER || 'neo4j';
    const password = process.env.NEO4J_PASSWORD || 'password';
    
    driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
      maxConnectionPoolSize: 50,
      connectionAcquisitionTimeout: 2 * 60 * 1000,
      connectionTimeout: 30 * 1000,
    });
    
    await driver.verifyConnectivity();
    logger.info('Neo4j connected successfully');
    
    await initializeSchema();
  } catch (error) {
    logger.warn('Neo4j connection failed - graph features will be disabled:', error);
    // Don't throw - allow app to run without Neo4j
  }
};

export const getSession = (): Session => {
  if (!driver) {
    throw new Error('Neo4j driver not initialized');
  }
  return driver.session();
};

export const disconnectNeo4j = async (): Promise<void> => {
  if (driver) {
    await driver.close();
    logger.info('Neo4j connection closed');
  }
};

const initializeSchema = async (): Promise<void> => {
  const session = getSession();
  try {
    const constraints = [
      'CREATE CONSTRAINT IF NOT EXISTS FOR (c:Commit) REQUIRE c.hash IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS FOR (f:File) REQUIRE f.path IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS FOR (a:Author) REQUIRE a.email IS UNIQUE',
      'CREATE CONSTRAINT IF NOT EXISTS FOR (r:Repository) REQUIRE r.url IS UNIQUE',
    ];
    
    const indexes = [
      'CREATE INDEX IF NOT EXISTS FOR (c:Commit) ON (c.timestamp)',
      'CREATE INDEX IF NOT EXISTS FOR (c:Commit) ON (c.message)',
      'CREATE INDEX IF NOT EXISTS FOR (f:File) ON (f.name)',
      'CREATE INDEX IF NOT EXISTS FOR (f:File) ON (f.extension)',
      'CREATE INDEX IF NOT EXISTS FOR (a:Author) ON (a.name)',
      'CREATE INDEX IF NOT EXISTS FOR (p:Pattern) ON (p.type)',
      'CREATE INDEX IF NOT EXISTS FOR (d:Decision) ON (d.type)',
    ];
    
    for (const constraint of constraints) {
      await session.run(constraint);
    }
    
    for (const index of indexes) {
      await session.run(index);
    }
    
    logger.info('Neo4j schema initialized');
  } catch (error) {
    logger.error('Failed to initialize Neo4j schema:', error);
  } finally {
    await session.close();
  }
};

export { driver };