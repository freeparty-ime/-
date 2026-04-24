import { Node, Edge } from 'reactflow';

export interface Preset {
  id: string;
  name: string;
  nodes: Node[];
  edges: Edge[];
}

export const PRESETS: Preset[] = [
  {
    id: 'blank',
    name: '🌟 空白画布 (Blank Canvas)',
    nodes: [],
    edges: []
  },
  {
    id: 'xor-combo',
    name: '🧠 异或门 (XOR) 底层拆解',
    nodes: [
      { id: 'in1', type: 'switchNode', position: { x: 50, y: 150 }, data: { value: true } },
      { id: 'in2', type: 'switchNode', position: { x: 50, y: 350 }, data: { value: false } },
      { id: 'not1', type: 'gateNode', position: { x: 250, y: 100 }, data: { type: 'NOT' } },
      { id: 'not2', type: 'gateNode', position: { x: 250, y: 400 }, data: { type: 'NOT' } },
      { id: 'and1', type: 'gateNode', position: { x: 450, y: 150 }, data: { type: 'AND' } },
      { id: 'and2', type: 'gateNode', position: { x: 450, y: 350 }, data: { type: 'AND' } },
      { id: 'or1', type: 'gateNode', position: { x: 650, y: 250 }, data: { type: 'OR' } },
      { id: 'out1', type: 'lightNode', position: { x: 800, y: 260 }, data: { value: true } },
    ],
    edges: [
      { id: 'e-in1-not1', source: 'in1', target: 'not1', targetHandle: 'a' },
      { id: 'e-in2-not2', source: 'in2', target: 'not2', targetHandle: 'a' },
      { id: 'e-in1-and2', source: 'in1', target: 'and2', targetHandle: 'a' },
      { id: 'e-in2-and1', source: 'in2', target: 'and1', targetHandle: 'b' },
      { id: 'e-not1-and1', source: 'not1', target: 'and1', targetHandle: 'a' },
      { id: 'e-not2-and2', source: 'not2', target: 'and2', targetHandle: 'b' },
      { id: 'e-and1-or1', source: 'and1', target: 'or1', targetHandle: 'a' },
      { id: 'e-and2-or1', source: 'and2', target: 'or1', targetHandle: 'b' },
      { id: 'e-or1-out1', source: 'or1', target: 'out1', targetHandle: 'a' },
    ]
  },
  {
    id: 'half-adder',
    name: '🧮 半加器验证 (Half Adder)',
    nodes: [
      { id: 'swA', type: 'switchNode', position: { x: 50, y: 150 }, data: { value: true } },
      { id: 'swB', type: 'switchNode', position: { x: 50, y: 250 }, data: { value: false } },
      { id: 'xor_sum', type: 'gateNode', position: { x: 300, y: 120 }, data: { type: 'XOR' } },
      { id: 'and_cout', type: 'gateNode', position: { x: 300, y: 280 }, data: { type: 'AND' } },
      { id: 'out_sum', type: 'lightNode', position: { x: 550, y: 130 }, data: { value: false } },
      { id: 'out_cout', type: 'lightNode', position: { x: 550, y: 290 }, data: { value: false } },
    ],
    edges: [
      { id: 'eA-x', source: 'swA', target: 'xor_sum', targetHandle: 'a' },
      { id: 'eB-x', source: 'swB', target: 'xor_sum', targetHandle: 'b' },
      { id: 'eA-a', source: 'swA', target: 'and_cout', targetHandle: 'a' },
      { id: 'eB-a', source: 'swB', target: 'and_cout', targetHandle: 'b' },
      { id: 'e_sum', source: 'xor_sum', target: 'out_sum', targetHandle: 'a' },
      { id: 'e_cout', source: 'and_cout', target: 'out_cout', targetHandle: 'a' },
    ]
  },
  {
    id: 'full-adder',
    name: '🤯 全加器验证 (Full Adder)',
    nodes: [
      { id: 'A', type: 'switchNode', position: { x: 50, y: 100 }, data: { value: false } },
      { id: 'B', type: 'switchNode', position: { x: 50, y: 200 }, data: { value: true } },
      { id: 'Cin', type: 'switchNode', position: { x: 50, y: 300 }, data: { value: true } },
      { id: 'xor1', type: 'gateNode', position: { x: 250, y: 150 }, data: { type: 'XOR' } },
      { id: 'xor2', type: 'gateNode', position: { x: 450, y: 200 }, data: { type: 'XOR' } },
      { id: 'and1', type: 'gateNode', position: { x: 250, y: 0 }, data: { type: 'AND' } },
      { id: 'and2', type: 'gateNode', position: { x: 450, y: 350 }, data: { type: 'AND' } },
      { id: 'or1', type: 'gateNode', position: { x: 650, y: 250 }, data: { type: 'OR' } },
      { id: 'SumOut', type: 'lightNode', position: { x: 750, y: 220 }, data: { value: false } },
      { id: 'Cout', type: 'lightNode', position: { x: 850, y: 270 }, data: { value: false } },
    ],
    edges: [
      { id: 'A_xor1', source: 'A', target: 'xor1', targetHandle: 'a' },
      { id: 'B_xor1', source: 'B', target: 'xor1', targetHandle: 'b' },
      { id: 'A_and1', source: 'A', target: 'and1', targetHandle: 'a' },
      { id: 'B_and1', source: 'B', target: 'and1', targetHandle: 'b' },
      { id: 'xor1_xor2', source: 'xor1', target: 'xor2', targetHandle: 'a' },
      { id: 'Cin_xor2', source: 'Cin', target: 'xor2', targetHandle: 'b' },
      { id: 'xor1_and2', source: 'xor1', target: 'and2', targetHandle: 'a' },
      { id: 'Cin_and2', source: 'Cin', target: 'and2', targetHandle: 'b' },
      { id: 'and1_or1', source: 'and1', target: 'or1', targetHandle: 'a' },
      { id: 'and2_or1', source: 'and2', target: 'or1', targetHandle: 'b' },
      { id: 'xor2_sum', source: 'xor2', target: 'SumOut', targetHandle: 'a' },
      { id: 'or1_cout', source: 'or1', target: 'Cout', targetHandle: 'a' },
    ]
  },
  {
    id: 'mux21',
    name: '🔀 2选1 数据选择器 (MUX)',
    nodes: [
      { id: 'Sel', type: 'switchNode', position: { x: 50, y: 100 }, data: { value: false } },
      { id: 'D0', type: 'switchNode', position: { x: 50, y: 200 }, data: { value: true } },
      { id: 'D1', type: 'switchNode', position: { x: 50, y: 300 }, data: { value: false } },
      { id: 'NotSel', type: 'gateNode', position: { x: 200, y: 80 }, data: { type: 'NOT' } },
      { id: 'And0', type: 'gateNode', position: { x: 400, y: 150 }, data: { type: 'AND' } },
      { id: 'And1', type: 'gateNode', position: { x: 400, y: 250 }, data: { type: 'AND' } },
      { id: 'Or1', type: 'gateNode', position: { x: 600, y: 200 }, data: { type: 'OR' } },
      { id: 'Out', type: 'lightNode', position: { x: 800, y: 220 }, data: { value: false } },
    ],
    edges: [
      { id: 'e1', source: 'Sel', target: 'NotSel', targetHandle: 'a' },
      { id: 'e2', source: 'NotSel', target: 'And0', targetHandle: 'a' },
      { id: 'e3', source: 'D0', target: 'And0', targetHandle: 'b' },
      { id: 'e4', source: 'Sel', target: 'And1', targetHandle: 'a' },
      { id: 'e5', source: 'D1', target: 'And1', targetHandle: 'b' },
      { id: 'e6', source: 'And0', target: 'Or1', targetHandle: 'a' },
      { id: 'e7', source: 'And1', target: 'Or1', targetHandle: 'b' },
      { id: 'e8', source: 'Or1', target: 'Out', targetHandle: 'a' },
    ]
  }
];
