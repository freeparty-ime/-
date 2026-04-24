import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, HelpCircle, Lock, Unlock, Sigma } from 'lucide-react';
import SwitchNode from './nodes/SwitchNode';
import GateNode from './nodes/GateNode';
import LightNode from './nodes/LightNode';
import DeletableEdge from './edges/DeletableEdge';
import { evaluateCircuit, generateFormulas } from '../utils/logic';
import { PRESETS } from '../utils/presets';

const nodeTypes = {
  switchNode: SwitchNode,
  lightNode: LightNode,
  gateNode: GateNode,
};

const edgeTypes = {
  deletableEdge: DeletableEdge,
};

let globalNodeChangeRef: any = null;

export default function LogicBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(PRESETS[1].nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(PRESETS[1].edges);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [formulas, setFormulas] = useState<{outputName: string, formula: string}[]>([]);

  const handleDeleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
  }, [setNodes]);

  // Run evaluation manually when edges change or switch toggles
  const evaluateAndApply = useCallback((currentNodes: Node[], currentEdges: Edge[]) => {
    const { nodes: newNodes, edges: newEdges } = evaluateCircuit(currentNodes, currentEdges);
    
    // Check what changed
    const nodesChanged = JSON.stringify(currentNodes.map(n => n.data.value)) !== JSON.stringify(newNodes.map(n => n.data.value));
    const edgesChanged = JSON.stringify(currentEdges.map(e => e.animated)) !== JSON.stringify(newEdges.map(e => e.animated));

    if (nodesChanged) setNodes(newNodes);
    if (edgesChanged) setEdges(newEdges);
    
    setFormulas(generateFormulas(newNodes, newEdges));
  }, [setNodes, setEdges]);

  // Expose node changes to nested components (SwitchNode)
  const handleSwitchChange = useCallback((id: string, newValue: boolean) => {
    setNodes((nds) => {
      const updatedNodes = nds.map(n => n.id === id ? { ...n, data: { ...n.data, value: newValue } } : n);
      setTimeout(() => evaluateAndApply(updatedNodes, edges), 0);
      return updatedNodes;
    });
  }, [setNodes, edges, evaluateAndApply]);

  // Inject handleSwitchChange and handleDeleteNode into nodes
  useEffect(() => {
    setNodes((nds) => 
      nds.map(n => {
        const needsOnChange = n.type === 'switchNode' && n.data.onChange !== handleSwitchChange;
        const needsOnDelete = n.data.onDelete !== handleDeleteNode;
        if (needsOnChange || needsOnDelete) {
          return {
            ...n,
            data: {
              ...n.data,
              ...(n.type === 'switchNode' ? { onChange: handleSwitchChange } : {}),
              onDelete: handleDeleteNode
            }
          };
        }
        return n;
      })
    );
  }, [handleSwitchChange, handleDeleteNode, setNodes]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => {
      const newEdges = addEdge({ ...params, type: 'deletableEdge', animated: false, style: { stroke: '#cbd5e1', strokeWidth: 3 } }, eds);
      setTimeout(() => evaluateAndApply(nodes, newEdges), 0);
      return newEdges;
    });
  }, [setEdges, nodes, evaluateAndApply]);

  // Also evaluate when an edge is deleted or nodes deleted
  useEffect(() => {
    const timer = setTimeout(() => {
      evaluateAndApply(nodes, edges);
    }, 100);
    return () => clearTimeout(timer);
  }, [nodes.length, edges.length]); 

  const onDragStart = (event: React.DragEvent, nodeType: string, gateType?: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    if (gateType) {
      event.dataTransfer.setData('application/gatetype', gateType);
    }
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const gateType = event.dataTransfer.getData('application/gatetype');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: uuidv4(),
        type,
        position,
        data: { 
          value: false,
          ...(type === 'gateNode' ? { type: gateType } : {}),
          ...(type === 'switchNode' ? { onChange: handleSwitchChange } : {}),
          onDelete: handleDeleteNode
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes, handleSwitchChange]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const clearCanvas = () => {
    setNodes([]);
    setEdges([]);
  };

  const loadPreset = (presetId: string) => {
    const preset = PRESETS.find(p => p.id === presetId);
    if (preset) {
      // Need to re-inject onChange to switches in the preset
      const presetNodes = preset.nodes.map(n => 
        n.type === 'switchNode' ? { ...n, data: { ...n.data, onChange: handleSwitchChange } } : n
      );
      setNodes(presetNodes);
      setEdges(preset.edges);
      setTimeout(() => evaluateAndApply(presetNodes, preset.edges), 50);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full font-sans text-slate-800 bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="h-[60px] bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 w-full">
        <div className="flex items-center gap-2 font-extrabold text-[18px] text-blue-600">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a4 4 0 0 0 0-8Z"/></svg>
          <span className="tracking-wide">逻辑电路实验室</span> <span className="text-slate-500 font-light text-sm ml-1">v1.2</span>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 display-flex flex-row overflow-hidden relative">
        {/* Sidebar Tools */}
        <aside className="w-[300px] h-full bg-white border-r border-slate-200 flex flex-col absolute z-10 left-0">
          <div className="p-5 flex-1 overflow-y-auto w-full">
            {/* Top Canvas Controls */}
            <div className="flex gap-2 mb-6">
              <button 
                onClick={clearCanvas} 
                className="flex-1 bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 rounded-md font-semibold text-xs py-2 tracking-wide transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 size={14} /> 清空画布
              </button>
              <button 
                onClick={() => setIsLocked(!isLocked)} 
                className={`flex-1 border rounded-md font-semibold text-xs py-2 tracking-wide transition-colors flex items-center justify-center gap-1.5 
                  ${isLocked ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
              >
                {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                {isLocked ? '解锁场景' : '锁定场景'}
              </button>
            </div>

            {/* Real-time Formulas */}
            <div className="space-y-2 mb-6 border border-slate-200 rounded-lg p-3 bg-slate-50 relative overflow-hidden">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-600 uppercase flex items-center gap-2 mb-3">
                <Sigma size={14} className="text-blue-500" /> 实时逻辑推导
              </h3>
              
              {formulas.length === 0 ? (
                <div className="text-slate-400 text-xs text-center py-4 border border-dashed border-slate-200 rounded bg-white">
                  暂无输出连接
                </div>
              ) : (
                <div className="space-y-2">
                  {formulas.map((f, i) => (
                    <div key={i} className="bg-white border text-left border-slate-200 rounded p-2">
                      <div className="text-[10px] font-bold text-slate-400 mb-0.5">{f.outputName} =</div>
                      <div className="text-[12px] font-mono text-blue-700 font-semibold break-all leading-[1.4] tracking-tight">
                        {f.formula}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 mb-6">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-3">输入与输出</h3>
              
              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'switchNode')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-red-500 rounded text-[10px] text-white flex items-center justify-center font-bold mr-3 tracking-wider">OFF</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">开关 (输入)</div>
              </div>
              
              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'lightNode')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-yellow-300 text-slate-800 rounded text-[10px] flex items-center justify-center font-bold mr-3 tracking-wider">OFF</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">灯泡 (输出)</div>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-3">逻辑门</h3>
              
              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'gateNode', 'AND')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-slate-700 rounded text-[10px] text-white flex items-center justify-center font-bold mr-3 tracking-wider">AND</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">AND 门</div>
              </div>
              
              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'gateNode', 'OR')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-slate-700 rounded text-[10px] text-white flex items-center justify-center font-bold mr-3 tracking-wider">OR</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">OR 门</div>
              </div>

              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'gateNode', 'NOT')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-slate-700 rounded text-[10px] text-white flex items-center justify-center font-bold mr-3 tracking-wider">NOT</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">NOT 门</div>
              </div>

              <div 
                className={`flex items-center p-2.5 border border-slate-200 rounded-lg transition-colors ${isLocked ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'bg-white cursor-grab active:cursor-grabbing hover:bg-slate-50 shadow-sm'}`}
                onDragStart={(e) => !isLocked && onDragStart(e, 'gateNode', 'XOR')} draggable={!isLocked}
              >
                <div className="w-10 h-6 bg-slate-700 rounded text-[10px] text-white flex items-center justify-center font-bold mr-3 tracking-wider">XOR</div>
                <div className="text-sm font-semibold text-slate-800 tracking-tight">XOR 门</div>
              </div>
            </div>

            {/* Presets Section Moved Down */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-3">教学场景预设</h3>
              <div className="flex flex-col gap-2">
                {PRESETS.map(p => (
                  <button 
                    key={p.id} 
                    onClick={() => loadPreset(p.id)}
                    className="w-full text-left p-3 border border-blue-100 bg-blue-50/50 hover:bg-blue-100/50 text-blue-700 text-xs font-semibold rounded-lg transition-colors flex items-center shadow-sm"
                  >
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Canvas Area */}
        <main className="w-full h-full pl-[300px]" ref={(r) => { /* drop ref */ }}>
          <ReactFlowProvider>
            <div className="h-full w-full" onDrop={!isLocked ? onDrop : undefined} onDragOver={!isLocked ? onDragOver : undefined}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                className={`bg-slate-50 ${isLocked ? 'locked-flow' : ''}`}
                nodesDraggable={!isLocked}
                nodesConnectable={!isLocked}
                elementsSelectable={!isLocked}
              >
                <Background 
                  color="#e2e8f0" 
                  gap={30} 
                  size={3} 
                />
                <Controls showInteractive={false} className="!bg-white !border-slate-200 !fill-slate-600 shadow-sm" />
              </ReactFlow>
            </div>
          </ReactFlowProvider>

          {/* Helper overlay */}
          <div className="absolute bottom-6 right-6 px-4 py-3 bg-white rounded-lg border border-slate-200 text-sm flex items-start gap-3 shadow-sm max-w-[280px]">
            <HelpCircle size={18} className="text-blue-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-slate-800 mb-1">{isLocked ? '🔒 场景已锁定' : '使用说明'}</p>
              <p className="text-slate-500 text-xs leading-relaxed">
                {isLocked 
                  ? '当前处于演示互动模式。您可以点击拨动开关查看电路变化，但不能修改连接或添加新元件。'
                  : '从侧边栏拖拽元件，连接引脚以构建你的逻辑电路。按 Delete 键或点击导线上的 × 号删除。'
                }
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
