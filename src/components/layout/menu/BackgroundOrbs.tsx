import { useMemo } from "react";

type Orb = {
  left: number;  
  top: number;  
  size: number;  
  color: string; 
};

const random = (min: number, max: number): number =>
  Math.random() * (max - min) + min;

const generateOrbs = (count: number, colors: string[]): Orb[] => {
  const orbs: Orb[] = [];
  for (let i = 0; i < count; i++) {
    const size = random(80, 280);
    const left = random(-10, 110); 
    const top = random(-10, 110);
    const color = colors[Math.floor(random(0, colors.length))];
    orbs.push({ left, top, size, color });
  }
  return orbs;
};

const BackgroundOrbs = ({ count = 14 }: { count?: number }) => {
  const colors = useMemo(
    () => ["var(--primary)", "var(--secondary)", "var(--tertiary)"],
    []
  );

  const orbs = useMemo(() => generateOrbs(count, colors), [count, colors]);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      {orbs.map((o, idx) => (
        <div
          key={idx}
          className="absolute rounded-full"
          style={{
            left: `${o.left}vw`,
            top: `${o.top}vh`,
            width: o.size,
            height: o.size,
            background: `radial-gradient(circle at 35% 35%, ${o.color}, transparent 65%)`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </div>
  );
};

export default BackgroundOrbs;
