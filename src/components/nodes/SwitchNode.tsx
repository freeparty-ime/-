import { Handle, Position } from 'reactflow';

export default function SwitchNode({ data, id }: any) {
  const isActive = !!data.value;

  const toggle = () => {
    if (data.onChange) {
      data.onChange(id, !isActive);
    }
  };

  return (
    <div className="group relative bg-white border border-slate-200 shadow-sm rounded-lg py-2 px-3 flex flex-col items-center">
      {data.onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); data.onDelete(id); }}
          className="node-delete-btn absolute -top-2 -right-2 w-5 h-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[14px] leading-none z-10"
          title="删除元件"
        >
          &times;
        </button>
      )}
      <div 
        onClick={toggle}
        className={`w-10 h-10 flex items-center justify-center rounded-lg text-white font-bold cursor-pointer transition-colors ${isActive ? 'bg-green-500' : 'bg-red-500'}`}
      >
        {isActive ? '1' : '0'}
      </div>
      <div className="text-[11px] font-bold text-slate-800 mt-2">开关</div>
      
      <Handle 
        type="source" 
        position={Position.Right} 
        id="out"
        className={`!right-[-6px] !top-1/2 w-[10px] h-[10px] border-0 rounded-full ${isActive ? 'bg-green-500' : 'bg-slate-400'}`} 
      />
    </div>
  );
}
