export const paintSnow = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#f7fbff');
  sky.addColorStop(0.45, '#e7f2fb');
  sky.addColorStop(1, '#d5e6f4');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const drifts = [
    [0.2, 0.18, 0.55, 0.16],
    [0.78, 0.3, 0.5, 0.14],
    [0.4, 0.52, 0.7, 0.18],
    [0.15, 0.74, 0.48, 0.16],
    [0.7, 0.82, 0.55, 0.18],
  ];
  drifts.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse((x ?? 0) * width, (y ?? 0) * height, (rx ?? 0) * width, (ry ?? 0) * height, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#c5d9ea';
  const specks = 90;
  for (let index = 0; index < specks; index += 1) {
    const nx = ((index * 47) % 100) / 100;
    const ny = ((index * 19) % 100) / 100;
    const radius = 1.5 + (index % 4);
    ctx.beginPath();
    ctx.arc(nx * width, ny * height, radius * (width / 360), 0, Math.PI * 2);
    ctx.fill();
  }
};

export type Point = { x: number; y: number };

export const eraseStroke = (
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  scaleX: number,
  scaleY: number,
  radius: number,
) => {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,1)';
  ctx.lineWidth = radius * 2 * scaleX;
  ctx.beginPath();
  ctx.moveTo(from.x * scaleX, from.y * scaleY);
  ctx.lineTo(to.x * scaleX, to.y * scaleY);
  ctx.stroke();
  ctx.restore();
};

export const clearedRatio = (ctx: CanvasRenderingContext2D, width: number, height: number): number => {
  const step = 16;
  const data = ctx.getImageData(0, 0, width, height).data;
  let clear = 0;
  let total = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = data[(y * width + x) * 4 + 3] ?? 255;
      total += 1;
      if (alpha < 28) clear += 1;
    }
  }
  if (total === 0) return 0;
  return clear / total;
};
