import React, { useRef, useMemo, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import { GraphData, GraphNode } from '../types';

interface Props {
  data: GraphData;
  onNodeClick?: (nodeId: string) => void;
}

export const CommitGraph3D: React.FC<Props> = ({ data, onNodeClick }) => {
  const fgRef = useRef<any>();

  const graphData = useMemo(() => {
    const nodeMap = new Map(data.nodes.map(n => [n.id, n]));
    
    return {
      nodes: data.nodes.map(node => ({
        ...node,
        color: getNodeColor(node),
        val: getNodeSize(node),
      })),
      links: data.edges.map(edge => ({
        source: edge.source,
        target: edge.target,
        color: getEdgeColor(edge.type),
        curvature: edge.type === 'parent_of' ? 0.3 : 0,
        particles: edge.type === 'changed' ? 2 : 0,
      })),
    };
  }, [data]);

  const getNodeColor = (node: GraphNode): string => {
    switch (node.type) {
      case 'commit':
        return '#4ADE80'; // Green for commits
      case 'author':
        return '#60A5FA'; // Blue for authors
      case 'file':
        return '#F59E0B'; // Amber for files
      case 'pattern':
        return '#A78BFA'; // Purple for patterns
      case 'feature':
        return '#F43F5E'; // Rose for features
      default:
        return '#9CA3AF';
    }
  };

  const getNodeSize = (node: GraphNode): number => {
    switch (node.type) {
      case 'commit':
        return 8;
      case 'author':
        return 12;
      case 'file':
        return 6;
      default:
        return 10;
    }
  };

  const getEdgeColor = (type: string): string => {
    switch (type) {
      case 'authored':
        return '#60A5FA';
      case 'changed':
        return '#F59E0B';
      case 'parent_of':
        return '#10B981';
      case 'implements':
        return '#A78BFA';
      default:
        return '#6B7280';
    }
  };

  const handleNodeClick = useCallback((node: any) => {
    if (onNodeClick && node.type === 'commit') {
      onNodeClick(node.id);
    }
    
    // Center camera on node
    if (fgRef.current) {
      const distance = 200;
      const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
      
      fgRef.current.cameraPosition(
        { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
        node,
        2000
      );
    }
  }, [onNodeClick]);

  const nodeThreeObject = useCallback((node: any) => {
    const geometry = new THREE.SphereGeometry(node.val / 2);
    const material = new THREE.MeshPhongMaterial({
      color: node.color,
      emissive: node.color,
      emissiveIntensity: 0.3,
      shininess: 100,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    
    if (node.type === 'commit') {
      // Add glow effect for commits
      const glowGeometry = new THREE.SphereGeometry(node.val * 0.7);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: node.color,
        transparent: true,
        opacity: 0.3,
      });
      const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
      mesh.add(glowMesh);
    }
    
    return mesh;
  }, []);

  const nodeLabel = useCallback((node: any) => {
    return `<div class="bg-black/80 text-white px-2 py-1 rounded text-xs">
      <div class="font-bold">${node.type}: ${node.label}</div>
      ${node.type === 'commit' ? `<div class="text-gray-300">${node.properties?.author || ''}</div>` : ''}
    </div>`;
  }, []);

  return (
    <div className="bg-gradient-to-br from-slate-900/90 to-purple-900/30 backdrop-blur-xl rounded-2xl overflow-hidden border border-purple-500/20 shadow-2xl shadow-purple-500/10" style={{ height: '600px' }}>
      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        nodeAutoColorBy="type"
        nodeThreeObject={nodeThreeObject}
        nodeLabel={nodeLabel}
        onNodeClick={handleNodeClick}
        linkDirectionalParticles="particles"
        linkDirectionalParticleSpeed={0.002}
        linkCurvature="curvature"
        linkColor="color"
        linkOpacity={0.6}
        backgroundColor="rgba(0,0,0,0)"
        showNavInfo={false}
        enableNodeDrag={true}
        enableNavigationControls={true}
        controlType="orbit"
      />
    </div>
  );
};