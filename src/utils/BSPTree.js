// BSP Tree implementation for Square Division

// Node class for BSP Tree
class BSPNode {
  constructor(bounds = null, splitAxis = null, splitValue = null) {
    this.bounds = bounds; // {x1, y1, x2, y2} representing the area
    this.splitAxis = splitAxis; // 'x' or 'y'
    this.splitValue = splitValue; // value where the split occurs
    this.front = null; // "front" child (greater than or equal to splitValue)
    this.back = null; // "back" child (less than splitValue)
    this.isLeaf = true; // whether this is a leaf node
    this.id = Math.random().toString(36).substr(2, 9); // unique ID for rendering
    this.depth = 0; // depth of the node in the tree
    this.color = this.generateColor(); // unique color for visualization
  }

  generateColor() {
    // Generate a color based on node ID for consistent coloring
    const hash = this.id.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 70%, 60%)`;
  }
}

// Main BSP Tree class
class BSPTree {
  constructor(bounds = { x1: 0, y1: 0, x2: 800, y2: 600 }) {
    this.root = new BSPNode(bounds);
    this.nodes = [this.root]; // Keep track of all nodes for visualization
    this.minSize = 20; // Minimum size for division
  }

  // Split a node along a given axis at the midpoint
  splitNode(node, axis) {
    if (!node.isLeaf) {
      console.warn("Attempted to split a non-leaf node");
      return false;
    }

    const { x1, y1, x2, y2 } = node.bounds;
    
    // Calculate midpoint for the split
    let position;
    if (axis === 'x') {
      position = x1 + (x2 - x1) / 2;
      // Check if we can split (minimum size constraint)
      if ((x2 - x1) / 2 < this.minSize) {
        return false;
      }
    } else { // axis === 'y'
      position = y1 + (y2 - y1) / 2;
      // Check if we can split (minimum size constraint)
      if ((y2 - y1) / 2 < this.minSize) {
        return false;
      }
    }

    // Set split information
    node.splitAxis = axis;
    node.splitValue = position;
    node.isLeaf = false;

    // Create child nodes with appropriate bounds
    if (axis === 'x') {
      node.back = new BSPNode({ x1, y1, x2: position, y2 });
      node.front = new BSPNode({ x1: position, y1, x2, y2 });
    } else { // axis === 'y'
      node.back = new BSPNode({ x1, y1, x2, y2: position });
      node.front = new BSPNode({ x1, y1: position, x2, y2 });
    }

    // Set depth for children
    node.back.depth = node.depth + 1;
    node.front.depth = node.depth + 1;

    // Add new nodes to the list
    this.nodes.push(node.back, node.front);
    return true;
  }

  // Generate a balanced BSP tree with alternating splits
  generateBalancedTree(maxDepth) {
    // Reset the tree
    this.root = new BSPNode(this.root.bounds);
    this.nodes = [this.root];

    let currentDepth = 0;
    let nodesToProcess = [{ node: this.root, depth: 0 }];

    while (nodesToProcess.length > 0 && currentDepth < maxDepth) {
      const { node, depth } = nodesToProcess.shift();
      
      if (depth >= maxDepth) continue;

      // Alternate split axis based on depth for more interesting patterns
      const axis = depth % 2 === 0 ? 'x' : 'y';
      
      if (this.splitNode(node, axis)) {
        // Add children to processing queue
        nodesToProcess.push(
          { node: node.back, depth: depth + 1 },
          { node: node.front, depth: depth + 1 }
        );
        currentDepth = Math.max(currentDepth, depth + 1);
      }
    }
    
    return this.nodes;
  }

  // Generate random splits while maintaining balance
  generateRandomTree(maxDepth) {
    // Reset the tree
    this.root = new BSPNode(this.root.bounds);
    this.nodes = [this.root];

    let nodesToProcess = [{ node: this.root, depth: 0 }];

    while (nodesToProcess.length > 0) {
      const { node, depth } = nodesToProcess.shift();
      
      if (depth >= maxDepth) continue;

      // Randomly decide whether to split this node
      if (Math.random() > 0.7 && depth < maxDepth - 1) continue;

      // Choose split axis - alternate for balance but with some randomness
      const axis = Math.random() < 0.5 ? 'x' : 'y';
      
      if (this.splitNode(node, axis)) {
        // Add children to processing queue
        nodesToProcess.push(
          { node: node.back, depth: depth + 1 },
          { node: node.front, depth: depth + 1 }
        );
      }
    }
    
    return this.nodes;
  }

  // Traverse the tree and apply a function to each node
  traverse(callback, node = this.root) {
    if (!node) return;
    
    callback(node);
    
    if (!node.isLeaf) {
      this.traverse(callback, node.front);
      this.traverse(callback, node.back);
    }
  }

  // Find the leaf node containing a point
  findLeafContainingPoint(x, y, node = this.root) {
    if (!node) return null;
    
    // Check if point is within node bounds
    const { x1, y1, x2, y2 } = node.bounds;
    if (x < x1 || x > x2 || y < y1 || y > y2) {
      return null;
    }
    
    // If this is a leaf, return it
    if (node.isLeaf) {
      return node;
    }
    
    // Otherwise, check which child contains the point
    if (node.splitAxis === 'x') {
      if (x < node.splitValue) {
        return this.findLeafContainingPoint(x, y, node.back);
      } else {
        return this.findLeafContainingPoint(x, y, node.front);
      }
    } else { // splitAxis === 'y'
      if (y < node.splitValue) {
        return this.findLeafContainingPoint(x, y, node.back);
      } else {
        return this.findLeafContainingPoint(x, y, node.front);
      }
    }
  }

  // Get tree statistics
  getStats() {
    const leaves = this.nodes.filter(node => node.isLeaf);
    const internal = this.nodes.filter(node => !node.isLeaf);
    const maxDepth = Math.max(...this.nodes.map(node => node.depth));
    
    return {
      totalNodes: this.nodes.length,
      leafNodes: leaves.length,
      internalNodes: internal.length,
      maxDepth: maxDepth,
      avgLeafSize: leaves.reduce((acc, node) => {
        const { x1, y1, x2, y2 } = node.bounds;
        return acc + ((x2 - x1) * (y2 - y1));
      }, 0) / leaves.length
    };
  }
}

export { BSPTree, BSPNode };