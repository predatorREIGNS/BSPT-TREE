import React, { useState, useEffect, useRef } from 'react';
import { BSPTree } from '../utils/BSPTree';
import '../styles/BSPVisualizer.css';

const BSPVisualizer = () => {
  const [tree, setTree] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [splitCount, setSplitCount] = useState(5);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [splitAxis, setSplitAxis] = useState('x');
  const [splitPosition, setSplitPosition] = useState(400);
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef(null);
  const canvasWidth = 800;
  const canvasHeight = 600;

  // Initialize the BSP tree
  useEffect(() => {
    const newTree = new BSPTree({ x1: 0, y1: 0, x2: canvasWidth, y2: canvasHeight });
    setTree(newTree);
    setNodes(newTree.nodes);
  }, []);

  // Generate a random tree with animation
  const generateRandomTree = async () => {
    if (!tree || isGenerating) return;
    
    setIsGenerating(true);
    // Simulate loading for better UX
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newNodes = tree.generateRandomTree(splitCount);
    setNodes([...newNodes]);
    setIsGenerating(false);
  };

  // Draw the BSP tree on canvas
  useEffect(() => {
    if (!canvasRef.current || !tree) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0f172a');
    gradient.addColorStop(1, '#1e293b');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x <= canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    
    // Draw all nodes
    tree.traverse((node) => {
      const { x1, y1, x2, y2 } = node.bounds;
      const width = x2 - x1;
      const height = y2 - y1;
      
      // Draw node bounds
      ctx.strokeStyle = node.isLeaf ? '#6366f1' : '#94a3b8';
      ctx.lineWidth = node.isLeaf ? 2 : 1;
      ctx.setLineDash(node.isLeaf ? [] : [5, 5]);
      ctx.strokeRect(x1 + 1, y1 + 1, width - 2, height - 2);
      ctx.setLineDash([]);
      
      // Draw split line if not a leaf
      if (!node.isLeaf) {
        ctx.beginPath();
        ctx.strokeStyle = '#06d6a0';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#06d6a0';
        
        if (node.splitAxis === 'x') {
          ctx.moveTo(node.splitValue, y1);
          ctx.lineTo(node.splitValue, y2);
        } else {
          ctx.moveTo(x1, node.splitValue);
          ctx.lineTo(x2, node.splitValue);
        }
        
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      
      // Highlight selected node
      if (selectedNode && node.id === selectedNode.id) {
        ctx.fillStyle = 'rgba(99, 102, 241, 0.3)';
        ctx.fillRect(x1, y1, width, height);
        
        // Draw selection border
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 3;
        ctx.strokeRect(x1, y1, width, height);
      }
      
      // Highlight hovered node
      if (hoveredNode && node.id === hoveredNode.id && node.id !== selectedNode?.id) {
        ctx.fillStyle = 'rgba(6, 214, 160, 0.2)';
        ctx.fillRect(x1, y1, width, height);
        
        ctx.strokeStyle = '#06d6a0';
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, width, height);
      }
      
      // Draw node ID for small enough nodes
      if (width > 60 && height > 40) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `#${node.id}`, 
          x1 + width / 2, 
          y1 + height / 2
        );
      }
    });
  }, [tree, nodes, selectedNode, hoveredNode]);

  // Handle canvas click
  const handleCanvasClick = (e) => {
    if (!tree) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find the leaf node containing the clicked point
    const node = tree.findLeafContainingPoint(x, y);
    setSelectedNode(node);
  };

  // Handle canvas mouse move
  const handleCanvasMouseMove = (e) => {
    if (!tree) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find the leaf node containing the mouse pointer
    const node = tree.findLeafContainingPoint(x, y);
    setHoveredNode(node);
  };

  // Handle manual split
  const handleSplitNode = () => {
    if (!selectedNode || !selectedNode.isLeaf || !tree) return;
    
    if (tree.splitNode(selectedNode, splitAxis, splitPosition)) {
      setNodes([...tree.nodes]);
      setSelectedNode(null);
    }
  };

  // Reset tree
  const resetTree = () => {
    const newTree = new BSPTree({ x1: 0, y1: 0, x2: canvasWidth, y2: canvasHeight });
    setTree(newTree);
    setNodes(newTree.nodes);
    setSelectedNode(null);
    setHoveredNode(null);
  };

  return (
    <div className="bsp-visualizer">
      <div className="visualizer-header">
        <div className="header-content">
          <h1 className="main-title">
            <span className="title-icon">🌳</span>
            BSP Tree Visualizer
          </h1>
          <p className="subtitle">Interactive Binary Space Partitioning Visualization</p>
        </div>
      </div>
      
      <div className="main-layout">
        <div className="control-section">
          <div className="control-panel">
            <div className="panel-group">
              <h3 className="panel-title">
                <span className="icon">⚡</span>
                Tree Generation
              </h3>
              
              <div className="control-item">
                <label className="control-label">
                  <span className="label-text">Split Count: {splitCount}</span>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={splitCount}
                    onChange={(e) => setSplitCount(parseInt(e.target.value))}
                    className="range-slider"
                  />
                </label>
              </div>
              
              <div className="button-group">
                <button 
                  onClick={generateRandomTree}
                  disabled={isGenerating}
                  className={`btn btn-primary ${isGenerating ? 'loading' : ''}`}
                >
                  {isGenerating ? (
                    <>
                      <span className="spinner"></span>
                      Generating...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">🎲</span>
                      Generate Random Tree
                    </>
                  )}
                </button>
                
                <button onClick={resetTree} className="btn btn-secondary">
                  <span className="btn-icon">🔄</span>
                  Reset Tree
                </button>
              </div>
            </div>
            
            <div className="panel-group">
              <h3 className="panel-title">
                <span className="icon">✂️</span>
                Manual Split
              </h3>
              
              <div className="control-item">
                <label className="control-label">
                  <span className="label-text">Split Axis</span>
                  <select 
                    value={splitAxis} 
                    onChange={(e) => setSplitAxis(e.target.value)}
                    className="form-select"
                  >
                    <option value="x">X Axis</option>
                    <option value="y">Y Axis</option>
                  </select>
                </label>
              </div>
              
              <div className="control-item">
                <label className="control-label">
                  <span className="label-text">Split Position</span>
                  <input 
                    type="number" 
                    value={splitPosition}
                    onChange={(e) => setSplitPosition(parseFloat(e.target.value))}
                    className="form-input"
                    min="0"
                    max={canvasWidth}
                  />
                </label>
              </div>
              
              <button 
                onClick={handleSplitNode}
                disabled={!selectedNode || !selectedNode.isLeaf}
                className="btn btn-accent"
              >
                <span className="btn-icon">🔪</span>
                Split Selected Node
              </button>
              
              {!selectedNode && (
                <div className="hint-message">
                  💡 Select a leaf node on the canvas to enable splitting
                </div>
              )}
            </div>
            
            <div className="panel-group">
              <h3 className="panel-title">
                <span className="icon">📊</span>
                Tree Statistics
              </h3>
              
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">{nodes.length}</div>
                  <div className="stat-label">Total Nodes</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{nodes.filter(node => node.isLeaf).length}</div>
                  <div className="stat-label">Leaf Nodes</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{nodes.filter(node => !node.isLeaf).length}</div>
                  <div className="stat-label">Internal Nodes</div>
                </div>
              </div>
            </div>
          </div>
          
          {selectedNode && (
            <div className="info-panel">
              <h3 className="panel-title">
                <span className="icon">🎯</span>
                Selected Node
              </h3>
              
              <div className="node-details">
                <div className="detail-row">
                  <span className="detail-label">Node ID:</span>
                  <span className="detail-value">#{selectedNode.id}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Bounds:</span>
                  <span className="detail-value">
                    ({selectedNode.bounds.x1}, {selectedNode.bounds.y1}) → ({selectedNode.bounds.x2}, {selectedNode.bounds.y2})
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Size:</span>
                  <span className="detail-value">
                    {selectedNode.bounds.x2 - selectedNode.bounds.x1} × {selectedNode.bounds.y2 - selectedNode.bounds.y1}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Type:</span>
                  <span className={`node-type ${selectedNode.isLeaf ? 'leaf' : 'internal'}`}>
                    {selectedNode.isLeaf ? 'Leaf Node' : 'Internal Node'}
                  </span>
                </div>
                {!selectedNode.isLeaf && (
                  <div className="detail-row">
                    <span className="detail-label">Split:</span>
                    <span className="detail-value">
                      {selectedNode.splitAxis}-axis at {selectedNode.splitValue}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="visualization-section">
          <div className="canvas-wrapper">
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              onClick={handleCanvasClick}
              onMouseMove={handleCanvasMouseMove}
              className="bsp-canvas"
            />
            
            <div className="canvas-overlay">
              <div className="coordinate-info">
                {hoveredNode && (
                  <div className="hover-info">
                    Node #{hoveredNode.id} • {hoveredNode.bounds.x2 - hoveredNode.bounds.x1}×{hoveredNode.bounds.y2 - hoveredNode.bounds.y1}
                  </div>
                )}
              </div>
              
              <div className="canvas-legend">
                <div className="legend-item">
                  <div className="legend-color leaf-color"></div>
                  <span>Leaf Node</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color internal-color"></div>
                  <span>Internal Node</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color split-color"></div>
                  <span>Split Line</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BSPVisualizer;