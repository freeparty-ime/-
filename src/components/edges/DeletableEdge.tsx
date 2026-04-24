import React from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, useReactFlow } from 'reactflow';

export default function DeletableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  animated,
}: any) {
  const { setEdges } = useReactFlow();
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  // BaseEdge animates natively if the flow graph adds the appropriate classes,
  // but just to be sure we can pass an explicit class for animation if needed.
  // Standard reactflow BaseEdge doesn't take 'animated' prop, so we'll rely on global .react-flow__edge-path

  return (
    <>
      <path
        id={id}
        style={style}
        className={`react-flow__edge-path ${animated ? 'react-flow__edge-path-animated' : ''}`}
        d={edgePath}
        markerEnd={markerEnd}
        strokeLinecap="round"
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan flex"
        >
          <button
            className="edge-delete-btn w-[18px] h-[18px] bg-white text-slate-400 hover:text-white hover:bg-rose-500 rounded-full border border-slate-300 shadow-sm flex items-center justify-center text-[14px] leading-none transition-all outline-none cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setEdges((es) => es.filter((e) => e.id !== id));
            }}
            title="删除导线"
          >
            &times;
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
