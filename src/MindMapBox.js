// src/MindMapBox.js
import React, { useEffect, useRef } from "react";
import { Network } from "vis-network/standalone";

export default function MindMapBox({ mindmap }) {
  const mindmapRef = useRef(null);

  useEffect(() => {
    if (!mindmap || !mindmapRef.current) return;

    const root = Object.keys(mindmap)[0];
    const keywords = mindmap[root] || [];

    const nodes = [{ id: 1, label: root, color: "#b39ddb" }];
    const edges = [];

    keywords.forEach((kw, index) => {
      const nodeId = index + 2;
      nodes.push({ id: nodeId, label: kw });
      edges.push({ from: 1, to: nodeId });
    });

    new Network(mindmapRef.current, { nodes, edges }, {
      nodes: {
        shape: "circle",
        font: { size: 18 },
      },
      edges: {
        color: "#888",
        width: 2,
      },
      physics: {
        stabilization: true,
        barnesHut: { springLength: 200 },
      },
    });
  }, [mindmap]);

  return (
    <div
      ref={mindmapRef}
      style={{
        width: "100%",
        height: "300px",
        border: "2px solid #ccc",
        borderRadius: "10px",
        marginTop: "10px",
      }}
    ></div>
  );
}
