import React, { useState, useEffect, useRef } from 'react';
import { BSPTree } from '../utils/BSPTree';
import '../styles/BSPVisualizer.css';

const BSPVisualizer = () => {
  const [tree, setTree] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [maxDepth, setMaxDepth] = useState(4);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [splitAxis, setSplitAxis] = useState('x');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationMode, setGenerationMode] = useState('balanced');
  const [animationSpeed, setAnimationSpeed] = useState(5);
  const [colorScheme, setColorScheme] = useState('rainbow');
  const canvasRef = useRef(null);
  const canvasWidth = 800;
  const canvasHeight = 600;

  // Initialize the BSP tree
  useEffect(() => {
    const newTree = new BSPTree({ x1: 0, y1: 0, x2: canvasWidth, y2: canvasHeight });
    setTree(newTree);
    setNodes(newTree.nodes);
  }, []);

  // Generate tree based on selected mode
  const generateTree = async () => {
    if (!tree || isGenerating) return;
    
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let newNodes;
    if (generationMode === 'balanced') {
      newNodes = tree.generateBalancedTree(maxDepth);
    } else {
      newNodes = tree.generateRandomTree(maxDepth);
    }
    
    setNodes([...newNodes]);
    setIsGenerating(false);
  };

  // Draw the BSP tree on canvas
  useEffect(() => {
    if (!canvasRef.current || !tree) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas with stunning gradient background
    const gradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, canvas.width / 1.5
    );
    gradient.addColorStop(0, '#0a0a0a');
    gradient.addColorStop(1, '#1a1a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw subtle grid pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    const gridSize = 40;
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
    
    // Draw all nodes with eye-catching styling
    tree.traverse((node) => {
      const { x1, y1, x2, y2 } = node.bounds;
      const width = x2 - x1;
      const height = y2 - y1;
      
      // Draw node with beautiful color schemes
      if (node.isLeaf) {
        let fillColor;
        const progress = node.depth / maxDepth;
        
        switch(colorScheme) {
          case 'rainbow':
            const hue = (node.depth * 40) % 360;
            fillColor = `hsla(${hue}, 80%, 60%, 0.8)`;
            break;
          case 'neon':
            fillColor = `hsla(${200 + node.depth * 20}, 100%, 50%, 0.7)`;
            break;
          case 'pastel':
            fillColor = `hsla(${node.depth * 60}, 70%, 70%, 0.6)`;
            break;
          case 'monochrome':
            const brightness = 30 + node.depth * 10;
            fillColor = `rgba(${brightness}, ${brightness + 20}, ${brightness + 40}, 0.8)`;
            break;
          default:
            fillColor = `hsla(${220 + node.depth * 30}, 70%, 60%, 0.8)`;
        }
        
        ctx.fillStyle = fillColor;
        ctx.fillRect(x1 + 2, y1 + 2, width - 4, height - 4);
        
        // Add inner glow effect
        const glowGradient = ctx.createRadialGradient(
          x1 + width/2, y1 + height/2, 0,
          x1 + width/2, y1 + height/2, Math.min(width, height)/2
        );
        glowGradient.addColorStop(0, 'rgba(255,255,255,0.3)');
        glowGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(x1 + 2, y1 + 2, width - 4, height - 4);
      }
      
      // Draw node borders with gradient
      const borderGradient = ctx.createLinearGradient(x1, y1, x2, y2);
      borderGradient.addColorStop(0, 'rgba(255,255,255,0.8)');
      borderGradient.addColorStop(1, 'rgba(255,255,255,0.4)');
      
      ctx.strokeStyle = borderGradient;
      ctx.lineWidth = node.isLeaf ? 2 : 1;
      ctx.setLineDash(node.isLeaf ? [] : [2, 3]);
      ctx.strokeRect(x1 + 1, y1 + 1, width - 2, height - 2);
      ctx.setLineDash([]);
      
      // Draw animated split lines
      if (!node.isLeaf) {
        ctx.beginPath();
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00ff88';
        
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
      
      // Highlight selected node with pulsing effect
      if (selectedNode && node.id === selectedNode.id) {
        const pulse = (Math.sin(Date.now() * 0.01) + 1) * 0.5;
        
        ctx.fillStyle = `rgba(255, 215, 0, ${0.2 + pulse * 0.1})`;
        ctx.fillRect(x1, y1, width, height);
        
        ctx.strokeStyle = `rgba(255, 215, 0, ${0.8 + pulse * 0.2})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(x1, y1, width, height);
      }
      
      // Highlight hovered node
      if (hoveredNode && node.id === hoveredNode.id && node.id !== selectedNode?.id) {
        ctx.fillStyle = 'rgba(0, 255, 255, 0.15)';
        ctx.fillRect(x1, y1, width, height);
        
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x1, y1, width, height);
      }
      
      // Draw node information with modern typography
      if (width > 60 && height > 40) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.fillText(
          `D${node.depth}`, 
          x1 + width / 2, 
          y1 + height / 2
        );
        
        if (width > 100 && height > 70) {
          ctx.font = '9px "Segoe UI", sans-serif';
          ctx.fillText(
            `${Math.round(width)}×${Math.round(height)}`, 
            x1 + width / 2, 
            y1 + height / 2 + 14
          );
        }
      }
    });
  }, [tree, nodes, selectedNode, hoveredNode, colorScheme, maxDepth]);

  // Handle canvas interactions
  const handleCanvasClick = (e) => {
    if (!tree) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = tree.findLeafContainingPoint(x, y);
    setSelectedNode(node);
  };

  const handleCanvasMouseMove = (e) => {
    if (!tree) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = tree.findLeafContainingPoint(x, y);
    setHoveredNode(node);
  };

  // Handle manual split
  const handleSplitNode = () => {
    if (!selectedNode || !selectedNode.isLeaf || !tree) return;
    
    if (tree.splitNode(selectedNode, splitAxis)) {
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

  // Get tree statistics
  const treeStats = tree ? tree.getStats() : null;

  return (
    <div className="bsp-visualizer">
      {/* Animated Background */}
      <div className="animated-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>
      
      <div className="visualizer-header">
        <div className="header-content">
          <div className="title-container">
            <div className="logo">
              <div className="logo-icon">◷</div>
            </div>
            <div className="title-text">
              <h1 className="main-title">Geometric Division Visualizer</h1>
              <p className="subtitle">
                Experience the beauty of recursive space partitioning with stunning visual effects
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="main-layout">
        <div className="control-section">
          <div className="control-panel glass-panel">
            <div className="panel-header">
              <div className="panel-icon">⚙️</div>
              <h3>Visualization Controls</h3>
            </div>
            
            <div className="control-group">
              <div className="control-item">
                <label className="control-label">
                  <span className="label-icon">📊</span>
                  <span className="label-text">Number of splits</span>
                  <span className="label-value">{maxDepth}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={maxDepth}
                  onChange={(e) => setMaxDepth(parseInt(e.target.value))}
                  className="modern-slider"
                />
              </div>
              
              <div className="control-item">
                <label className="control-label">
                  <span className="label-icon">🎨</span>
                  <span className="label-text">Color Theme</span>
                </label>
                <div className="color-schemes">
                  {['rainbow', 'neon', 'pastel', 'monochrome'].map(scheme => (
                    <button
                      key={scheme}
                      className={`color-scheme-btn ${colorScheme === scheme ? 'active' : ''}`}
                      onClick={() => setColorScheme(scheme)}
                      data-scheme={scheme}
                    >
                      {scheme}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="control-item">
                <label className="control-label">
                  <span className="label-icon">🌪️</span>
                  <span className="label-text">Generation Style</span>
                </label>
                <div className="style-buttons">
                  <button
                    className={`style-btn ${generationMode === 'balanced' ? 'active' : ''}`}
                    onClick={() => setGenerationMode('balanced')}
                  >
                    <span className="btn-icon">⚖️</span>
                    Balanced
                  </button>
                  <button
                    className={`style-btn ${generationMode === 'random' ? 'active' : ''}`}
                    onClick={() => setGenerationMode('random')}
                  >
                    <span className="btn-icon">🎲</span>
                    Random
                  </button>
                </div>
              </div>
            </div>
            
            <div className="action-buttons">
              <button 
                onClick={generateTree}
                disabled={isGenerating}
                className={`generate-btn ${isGenerating ? 'loading' : ''}`}
              >
                {isGenerating ? (
                  <>
                    <div className="btn-spinner"></div>
                    Generating Patterns...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">✨</span>
                    Generate Visualization
                  </>
                )}
              </button>
              
              <button onClick={resetTree} className="reset-btn">
                <span className="btn-icon">🔄</span>
                Reset Canvas
              </button>
            </div>
          </div>
          
          <div className="info-panel glass-panel">
            <div className="panel-header">
              <div className="panel-icon">📈</div>
              <h3>Real-time Statistics</h3>
            </div>
            
            {treeStats && (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">🌳</div>
                  <div className="stat-content">
                    <div className="stat-value">{treeStats.totalNodes}</div>
                    <div className="stat-label">Total Nodes</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🍃</div>
                  <div className="stat-content">
                    <div className="stat-value">{treeStats.leafNodes}</div>
                    <div className="stat-label">Leaf Squares</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📏</div>
                  <div className="stat-content">
                    <div className="stat-value">{treeStats.maxDepth}</div>
                    <div className="stat-label">Max Depth</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🔺</div>
                  <div className="stat-content">
                    <div className="stat-value">{Math.round(treeStats.avgLeafSize)}</div>
                    <div className="stat-label">Avg Area</div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="progression-info">
              <h4>Geometric Pattern</h4>
              <p>Each division follows 2<sup>n</sup> progression</p>
              <div className="pattern-visual">
                {[1, 2, 4, 8].map((num, i) => (
                  <div key={i} className="pattern-item">
                    <div className="pattern-value">2<sup>{i}</sup> = {num}</div>
                    <div className="pattern-bar" style={{width: `${(num/8)*100}%`}}></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {selectedNode && (
            <div className="selection-panel glass-panel">
              <div className="panel-header">
                <div className="panel-icon">🎯</div>
                <h3>Selected Square</h3>
              </div>
              
              <div className="node-details">
                <div className="detail-item">
                  <span className="detail-label">Depth Level</span>
                  <span className="detail-value highlight">{selectedNode.depth}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Dimensions</span>
                  <span className="detail-value">
                    {Math.round(selectedNode.bounds.x2 - selectedNode.bounds.x1)} × {Math.round(selectedNode.bounds.y2 - selectedNode.bounds.y1)}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Position</span>
                  <span className="detail-value">
                    ({Math.round(selectedNode.bounds.x1)}, {Math.round(selectedNode.bounds.y1)})
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Area</span>
                  <span className="detail-value">
                    {Math.round((selectedNode.bounds.x2 - selectedNode.bounds.x1) * (selectedNode.bounds.y2 - selectedNode.bounds.y1))} px²
                  </span>
                </div>
              </div>
              
              <div className="split-controls">
                <div className="axis-selector">
                  <button
                    className={`axis-btn ${splitAxis === 'x' ? 'active' : ''}`}
                    onClick={() => setSplitAxis('x')}
                  >
                    Vertical Split
                  </button>
                  <button
                    className={`axis-btn ${splitAxis === 'y' ? 'active' : ''}`}
                    onClick={() => setSplitAxis('y')}
                  >
                    Horizontal Split
                  </button>
                </div>
                <button 
                  onClick={handleSplitNode}
                  disabled={!selectedNode.isLeaf}
                  className="split-btn"
                >
                  <span className="btn-icon">✂️</span>
                  Divide This Square
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="visualization-section">
          <div className="canvas-container">
            <div className="canvas-wrapper">
              <canvas
                ref={canvasRef}
                width={canvasWidth}
                height={canvasHeight}
                onClick={handleCanvasClick}
                onMouseMove={handleCanvasMouseMove}
                className="visualization-canvas"
              />
              
              <div className="canvas-overlay">
                <div className="hover-info">
                  {hoveredNode ? (
                    <div className="hover-card">
                      <div className="hover-title">Square #{hoveredNode.id.slice(-4)}</div>
                      <div className="hover-details">
                        Depth {hoveredNode.depth} • {Math.round(hoveredNode.bounds.x2 - hoveredNode.bounds.x1)}×{Math.round(hoveredNode.bounds.y2 - hoveredNode.bounds.y1)}
                      </div>
                    </div>
                  ) : (
                    <div className="hover-placeholder">
                      🖱️ Hover over squares to see details
                    </div>
                  )}
                </div>
                
                <div className="visualization-legend">
                  <div className="legend-title">Visual Guide</div>
                  <div className="legend-items">
                    <div className="legend-item">
                      <div className="legend-color depth-color"></div>
                      <span>Color = Depth Level</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color split-color"></div>
                      <span>Division Lines</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color selected-color"></div>
                      <span>Selected Square</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="visualization-footer">
            <div className="footer-info">
              <div className="info-item">
                <div className="info-icon">💡</div>
                <div className="info-text">
                  <strong>Pro Tip:</strong> Click any square to select and divide it
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon">🔍</div>
                <div className="info-text">
                  <strong>Pattern:</strong> Each division creates geometric progression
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