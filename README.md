# Codebase Time Machine

Navigate any codebase through time, understanding evolution of features and architectural decisions.

## Features

- **Git History Analysis**: Clone and analyze full git history of any repository
- **Semantic Understanding**: AI-powered analysis of code changes using Anthropic Claude
- **3D Visualization**: Interactive force-directed graph showing commit relationships
- **Timeline Navigation**: Scrub through repository history with visual timeline
- **Pattern Detection**: Identify architectural patterns and design decisions
- **Code Ownership**: Visualize code ownership and contribution trends
- **Natural Language Queries**: Ask questions about codebase evolution
- **Insights & Recommendations**: Get AI-generated insights about the codebase

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Databases**: MongoDB (metadata), Neo4j (graph relationships)
- **AI**: Anthropic Claude API for semantic analysis
- **Frontend**: React, TypeScript, Tailwind CSS
- **Visualization**: react-force-graph-3d, D3.js
- **Deployment**: Railway with Docker

## Prerequisites

- Node.js 18+
- MongoDB
- Neo4j
- Anthropic API key

## Installation

1. Clone the repository:
```bash
git clone https://github.com/rvasappa/codebase_time_machine.git
cd codebase_time_machine
```

2. Install dependencies:
```bash
npm run install:all
```

3. Set up environment variables:
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

4. Start the development servers:
```bash
npm run dev
```

## Environment Variables

Create a `backend/.env` file with:

```env
PORT=5001
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/codebase-time-machine

# Neo4j
NEO4J_URI=neo4j://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password

# Anthropic API
ANTHROPIC_API_KEY=your_api_key_here

# Git Configuration
GIT_CLONE_DIR=./repositories
MAX_REPO_SIZE_MB=500
```

## Usage

1. Open http://localhost:3000 in your browser
2. Enter a Git repository URL
3. Wait for initial analysis to complete
4. Explore the codebase evolution through:
   - 3D commit graph
   - Timeline navigation
   - Natural language queries
   - Insights panel

## API Endpoints

- `POST /api/repository/clone` - Clone and analyze a repository
- `GET /api/graph/:repoId/commit-graph` - Get commit graph data
- `POST /api/query/:repoId/ask` - Ask questions about the codebase
- `GET /api/analysis/:repoId/insights` - Get AI-generated insights

## Deployment

### Railway

1. Connect your GitHub repository to Railway
2. Add environment variables in Railway dashboard
3. Deploy with automatic builds

### Docker

```bash
docker build -t codebase-time-machine .
docker run -p 5001:5001 --env-file backend/.env codebase-time-machine
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Author

Raghav Vasappanavara