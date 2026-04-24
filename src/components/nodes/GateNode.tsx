import { Handle, Position } from 'reactflow';

export default function GateNode({ data, id }: any) {
  const type = data.type || 'AND';
  const isActive = !!data.value;

  return (
    <div className="group relative bg-white border border-slate-300 shadow-sm rounded-md py-3 px-4 min-w-[80px] flex flex-col items-center transition-all hover:shadow-md">
      {data.onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); data.onDelete(id); }}
          className="node-delete-btn absolute -top-2 -right-2 w-5 h-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[14px] leading-none z-10"
          title="删除元件"
        >
          &times;
        </button>
      )}
      <div className="font-mono font-bold tracking-widest text-[#1e293b] text-base mb-1">
        {type}
      </div>
      
      {/* Visual active indicator (subtle glow on border if active, or just keep it simple) */}
      <div className={`absolute inset-0 rounded-md border-2 pointer-events-none transition-colors ${isActive ? 'border-blue-400' : 'border-transparent'}`} />

      {/* Inputs */}
      <Handle 
        type="target" 
        position={Position.Left} 
        id="a" 
        className="!left-[-6px] !top-1/3 w-[12px] h-[12px] !bg-slate-400 !border-2 !border-white rounded-sm" 
      />
      {type !== 'NOT' && (
        <Handle 
          type="target" 
          position={Position.Left} 
          id="b" 
          className="!left-[-6px] !top-2/3 w-[12px] h-[12px] !bg-slate-400 !border-2 !border-white rounded-sm" 
        />
      )}

      {/* Output */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="out" 
        className={`!right-[-6px] !top-1/2 w-[12px] h-[12px] border-2 border-white rounded-full ${isActive ? '!bg-green-500' : '!bg-slate-400'}`} 
      />
    </div>
  );
}
