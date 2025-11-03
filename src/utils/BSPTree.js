// BSP Tree implementation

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
  }
}

// Main BSP Tree class
class BSPTree {
  constructor(bounds = { x1: 0, y1: 0, x2: 800, y2: 600 }) {
    this.root = new BSPNode(bounds);
    this.nodes = [this.root]; // Keep track of all nodes for visualization
  }

  // Split a node along a given axis at a given position
  splitNode(node, axis, position) {
    if (!node.isLeaf) {
      console.warn("Attempted to split a non-leaf node");
      return false;
    }

    const { x1, y1, x2, y2 } = node.bounds;
    
    // Validate the split position is within bounds
    if ((axis === 'x' && (position <= x1 || position >= x2)) || 
        (axis === 'y' && (position <= y1 || position >= y2))) {
      console.warn("Split position out of bounds");
      return false;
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

    // Add new nodes to the list
    this.nodes.push(node.back, node.front);
    return true;
  }

  // Generate a random BSP tree with a specified s
  generateRandomTree(numSplits) {
    // Reset the tree
    this.root = new BSPNode(this.root.bounds);
    this.nodes = [this.root];

    let splitsRemaining = numSplits;
    let leafNodes = [this.root];

    while (splitsRemaining > 0 && leafNodes.length > 0) {
      // Randomly select a leaf node to split
      const randomIndex = Math.floor(Math.random() * leafNodes.length);
      const nodeToSplit = leafNodes[randomIndex];
      
      // Remove the selected node from the leaf nodes list
      leafNodes.splice(randomIndex, 1);
      
      // Determine split axis and position
      const axis = Math.random() < 0.5 ? 'x' : 'y';
      const { x1, y1, x2, y2 } = nodeToSplit.bounds;
      
      // Calculate a random position for the split
      let position;
      if (axis === 'x') {
        // Ensure we have enough space to make a meaningful split
        if (x2 - x1 < 20) continue;
        position = x1 + Math.random() * (x2 - x1 - 10) + 5;
      } else {
        // Ensure we have enough space to make a meaningful split
        if (y2 - y1 < 20) continue;
        position = y1 + Math.random() * (y2 - y1 - 10) + 5;
      }
      
      // Perform the split
      if (this.splitNode(nodeToSplit, axis, position)) {
        // Add the new leaf nodes to our list
        leafNodes.push(nodeToSplit.front, nodeToSplit.back);
        splitsRemaining--;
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
}

export { BSPTree, BSPNode };