import { Handle, Position } from 'reactflow';

export default function LightNode({ data, id }: any) {
  const isActive = !!data.value;

  return (
    <div className="group relative flex flex-col items-center">
      {data.onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); data.onDelete(id); }}
          className="node-delete-btn absolute -top-1 -right-4 w-5 h-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[14px] leading-none z-10"
          title="删除元件"
        >
          &times;
        </button>
      )}
      <Handle 
        type="target" 
        id="a"
        position={Position.Left} 
        className={`!left-[-12px] !top-[30px] w-[10px] h-[10px] border-0 rounded-full ${isActive ? 'bg-green-500' : 'bg-slate-400'}`}
      />
      
      <div className={`w-[60px] h-[60px] rounded-full border-4 transition-all duration-300 ${isActive ? 'bg-yellow-300 border-yellow-400 shadow-[0_0_20px_rgba(253,224,71,0.6)]' : 'bg-slate-200 border-slate-300'}`}>
      </div>
      <div className="mt-2 font-bold text-[12px] text-slate-800">灯泡</div>
    </div>
  );
}
