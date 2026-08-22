/**
 * frontend/src/components/common/GeometricBackground.jsx
 * ------------------------------------------------------
 * خلفية ثلاثية الأبعاد تفاعلية (3D Low-Poly Molecular & Crystalline Lattice)
 * تتفاعل برقة مع حركة مؤشر الفأرة (Parallax) وتمنح المنظومة عمقاً تكنولوجياً
 * رصيناً وفائق الاحترافية دون التأثير على قراءة الجداول والبيانات.
 */

import React, { useEffect, useRef } from 'react';

export const GeometricBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates for 3D parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    // Generate 3D molecular lattice nodes
    const nodeCount = 38;
    const nodes = [];
    const radius = Math.min(width, height) * 0.42;

    for (let i = 0; i < nodeCount; i++) {
      // Golden spiral distribution on a 3D sphere / ellipsoid
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;

      nodes.push({
        x: radius * Math.cos(theta) * Math.sin(phi) + (Math.random() - 0.5) * 60,
        y: radius * Math.sin(theta) * Math.sin(phi) + (Math.random() - 0.5) * 60,
        z: radius * Math.cos(phi) + (Math.random() - 0.5) * 60,
        size: Math.random() * 2.5 + 2,
        colorType: i % 4, // 0: teal, 1: slate, 2: emerald, 3: silver
      });
    }

    // Connect nodes that are within a certain distance
    const maxConnectionDist = radius * 0.55;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
      targetRotY = mouseX * 0.45;
      targetRotX = -mouseY * 0.45;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let baseRotation = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth damping interpolation for parallax
      currentRotX += (targetRotX - currentRotX) * 0.04;
      currentRotY += (targetRotY - currentRotY) * 0.04;
      baseRotation += 0.0015;

      const rotX = currentRotX;
      const rotY = currentRotY + baseRotation;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      // Project 3D nodes to 2D
      const projected = [];
      const fov = 700;
      const centerX = width * 0.5;
      const centerY = height * 0.5;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        // 3D Rotation Y
        let x1 = n.x * cosY - n.z * sinY;
        let z1 = n.z * cosY + n.x * sinY;

        // 3D Rotation X
        let y1 = n.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + n.y * sinX;

        // Perspective projection
        const scale = fov / (fov + z2 + 200);
        const x2D = x1 * scale + centerX;
        const y2D = y1 * scale + centerY;
        const alpha = Math.max(0.04, Math.min(0.28, (z2 + radius) / (radius * 2) * 0.28));

        projected.push({
          x: x2D,
          y: y2D,
          z: z2,
          scale,
          alpha,
          colorType: n.colorType,
          size: n.size * scale,
        });
      }

      // Draw structural crystalline bonds
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i];
          const p2 = projected[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxConnectionDist * ((p1.scale + p2.scale) * 0.5)) {
            const lineAlpha = (1 - dist / (maxConnectionDist * ((p1.scale + p2.scale) * 0.5))) * Math.min(p1.alpha, p2.alpha) * 0.8;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(15, 118, 110, ${lineAlpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Draw molecular nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.2, p.size), 0, Math.PI * 2);

        if (p.colorType === 0) {
          ctx.fillStyle = `rgba(13, 148, 136, ${p.alpha * 1.5})`; // Teal
        } else if (p.colorType === 1) {
          ctx.fillStyle = `rgba(51, 65, 85, ${p.alpha * 1.8})`; // Slate
        } else if (p.colorType === 2) {
          ctx.fillStyle = `rgba(4, 120, 87, ${p.alpha * 1.6})`; // Emerald
        } else {
          ctx.fillStyle = `rgba(2, 132, 199, ${p.alpha * 1.4})`; // Sky
        }

        ctx.fill();

        // Subtle core point
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, p.size * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 2})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.65,
      }}
      aria-hidden="true"
    />
  );
};

export default GeometricBackground;
