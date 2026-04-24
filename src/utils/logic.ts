import { Edge, Node } from 'reactflow';

export function evaluateCircuit(nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } {
  const nodeValues = new Map<string, boolean>();

  // Initialize
  nodes.forEach(node => {
    if (node.type === 'switchNode') {
      nodeValues.set(node.id, !!node.data.value);
    } else {
      nodeValues.set(node.id, false);
    }
  });

  let changed = true;
  let iterations = 0;
  const MAX_ITERATIONS = 50;

  while (changed && iterations < MAX_ITERATIONS) {
    changed = false;
    iterations++;

    nodes.forEach(node => {
      if (node.type === 'switchNode') return;

      const incomingEdges = edges.filter(e => e.target === node.id);
      
      const getInputValue = (handleId: string) => {
        const edge = incomingEdges.find(e => e.targetHandle === handleId);
        if (!edge) return false;
        return nodeValues.get(edge.source) || false;
      };

      const valA = getInputValue('a');
      const valB = getInputValue('b');
      let newValue = false;

      if (node.type === 'lightNode') {
        newValue = valA === true;
      } else if (node.type === 'gateNode') {
        const gateType = node.data.type;
        switch (gateType) {
          case 'AND': newValue = valA && valB; break;
          case 'OR': newValue = valA || valB; break;
          case 'XOR': newValue = !!(valA !== valB && (valA || valB)); break; // strict boolean XOR
          case 'NOT': newValue = !valA; break;
        }
      }

      if (nodeValues.get(node.id) !== newValue) {
        nodeValues.set(node.id, newValue);
        changed = true;
      }
    });
  }

  // Update nodes
  const updatedNodes = nodes.map(node => {
    const val = nodeValues.get(node.id) || false;
    if (node.data.value !== val) {
      return { ...node, data: { ...node.data, value: val } };
    }
    return node;
  });

  // Update edges with animation/colors based on source node value
  const updatedEdges = edges.map(edge => {
    const sourceVal = nodeValues.get(edge.source) || false;
    const isAnimated = sourceVal;
    
    // We update the style
    const strokeColor = sourceVal ? '#22c55e' : '#cbd5e1'; 
    const strokeWidth = 3;

    return {
      ...edge,
      type: edge.type || 'deletableEdge',
      animated: isAnimated,
      style: {
        ...edge.style,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
      }
    };
  });

  return { nodes: updatedNodes, edges: updatedEdges };
}

export function generateFormulas(nodes: Node[], edges: Edge[]): { outputName: string, formula: string }[] {
  const switchNodes = nodes.filter(n => n.type === 'switchNode').sort((a, b) => a.position.y - b.position.y);
  const switchMap = new Map();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  switchNodes.forEach((node, index) => {
    let name = alphabet[index % 26]; 
    if (node.id === 'Cin') name = 'C_in';
    if (node.id === 'Sel') name = 'Sel';
    if (node.id === 'D0') name = 'D0';
    if (node.id === 'D1') name = 'D1';
    switchMap.set(node.id, name);
  });

  const lightNodes = nodes.filter(n => n.type === 'lightNode').sort((a, b) => a.position.y - b.position.y);
  
  const formulas: { outputName: string, formula: string }[] = [];

  const buildExpr = (nodeId: string, visited: Set<string>): string => {
    if (visited.has(nodeId)) return '(Loop)';
    visited.add(nodeId);

    const node = nodes.find(n => n.id === nodeId);
    if (!node) {
      visited.delete(nodeId);
      return '0';
    }

    if (node.type === 'switchNode') {
      const res = switchMap.get(nodeId) || 'S';
      visited.delete(nodeId);
      return res;
    }

    if (node.type === 'gateNode') {
      const type = node.data.type || 'AND';
      const incomingEdges = edges.filter(e => e.target === nodeId);
      
      if (type === 'NOT') {
        const edgeA = incomingEdges.find(e => e.targetHandle === 'a');
        const exprA = edgeA ? buildExpr(edgeA.source, visited) : '0';
        visited.delete(nodeId);
        if (exprA.startsWith('(') && exprA.endsWith(')')) {
          return `¬${exprA}`;
        }
        if (exprA.length <= 4) {
          return `¬${exprA}`;
        }
        return `¬(${exprA})`;
      } else {
        const edgeA = incomingEdges.find(e => e.targetHandle === 'a');
        const edgeB = incomingEdges.find(e => e.targetHandle === 'b');
        const exprA = edgeA ? buildExpr(edgeA.source, visited) : '0';
        const exprB = edgeB ? buildExpr(edgeB.source, visited) : '0';

        visited.delete(nodeId);
        let op = '·';
        if (type === 'OR') op = '+';
        if (type === 'XOR') op = '⊕';
        
        return `(${exprA} ${op} ${exprB})`;
      }
    }

    visited.delete(nodeId);
    return '0';
  };

  lightNodes.forEach((light, i) => {
    const incomingEdge = edges.find(e => e.target === light.id);
    let expr = '0';
    if (incomingEdge) {
      expr = buildExpr(incomingEdge.source, new Set());
    }
    let outName = `Y${i+1}`;
    if (light.id === 'SumOut' || light.id === 'out_sum') outName = 'Sum';
    if (light.id === 'Cout' || light.id === 'out_cout') outName = 'Cout';
    if (light.id === 'Out') outName = 'Out';
    
    // Only push if there is a connected expression
    if (expr !== '0') {
      formulas.push({ outputName: outName, formula: expr });
    }
  });

  return formulas;
}
