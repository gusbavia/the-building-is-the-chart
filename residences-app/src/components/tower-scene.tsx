import { useEffect, useRef } from "react";
import type { Home, Shape } from "../tower-data";

type Props = {
    homes: Home[];
    shapes: Shape[];
    dark: boolean;
    status: string | null;
    floorRange: [number, number];
    hoveredFloor: number | null;
    hoveredHome: number | null;
    onHover: (id: number | null) => void;
    onSelect: (id: number) => void;
};

function path(ctx: CanvasRenderingContext2D, shape: Shape) {
    ctx.beginPath();
    ctx.moveTo(shape.x1, shape.y1);
    ctx.lineTo(shape.x2, shape.y2);
    ctx.lineTo(shape.x3, shape.y3);
    ctx.lineTo(shape.x4, shape.y4);
    ctx.closePath();
}

export function TowerScene({ homes, shapes, dark, status, floorRange, hoveredFloor, hoveredHome, onHover, onSelect }: Props) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const image = new Image();
        image.src = dark ? "/art/tower-night.webp" : "/art/tower-day.webp";
        const byId = new Map(homes.map(home => [home.id, home]));
        let frame = 0;
        let active = true;
        let started = false;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const draw = (time: number) => {
            if (!active || !image.complete || !image.naturalWidth) return;
            ctx.clearRect(0, 0, 1600, 900);
            ctx.drawImage(image, 0, 0, 1600, 900);
            const floorShapes = shapes.filter(shape => byId.get(shape.id)?.floor === hoveredFloor);
            if (floorShapes.length) {
                const xs = floorShapes.flatMap(s => [s.x1, s.x2, s.x3, s.x4]);
                const ys = floorShapes.flatMap(s => [s.y1, s.y2, s.y3, s.y4]);
                ctx.fillStyle = dark ? "rgba(255,232,196,.16)" : "rgba(201,166,107,.2)";
                ctx.fillRect(Math.min(...xs) - 8, Math.min(...ys) - 4, Math.max(...xs) - Math.min(...xs) + 16, Math.max(...ys) - Math.min(...ys) + 8);
            }
            for (const shape of shapes) {
                const home = byId.get(shape.id);
                if (!home) continue;
                const matched = (!status || home.status === status) && home.floor >= floorRange[0] && home.floor <= floorRange[1];
                const pulse = reduced ? 1 : .8 + .2 * Math.sin(time / 1300);
                ctx.save();
                path(ctx, shape);
                ctx.clip();
                ctx.globalCompositeOperation = "multiply";
                ctx.fillStyle = home.status === "Vacant" ? (dark ? "rgb(60,68,88)" : "rgb(112,118,132)") :
                    home.status === "Overdue" ? (dark ? "rgb(255,146,124)" : "rgb(228,105,82)") :
                    home.status === "Due" ? (dark ? "rgb(255,214,150)" : "rgb(246,196,110)") : "white";
                ctx.fillRect(0, 0, 1600, 900);
                if (dark && home.status !== "Vacant") {
                    ctx.globalCompositeOperation = "screen";
                    ctx.fillStyle = home.status === "Overdue" ? `rgba(255,78,50,${.35 * pulse})` : home.status === "Due" ? "rgba(255,174,78,.22)" : "rgba(255,228,186,.08)";
                    ctx.fillRect(0, 0, 1600, 900);
                }
                if (!matched) {
                    ctx.globalCompositeOperation = dark ? "multiply" : "screen";
                    ctx.fillStyle = dark ? "rgb(70,76,92)" : "rgba(255,255,255,.62)";
                    ctx.fillRect(0, 0, 1600, 900);
                }
                ctx.restore();
                if (home.status === "Overdue" && matched) {
                    ctx.save();
                    ctx.globalCompositeOperation = dark ? "screen" : "source-over";
                    ctx.shadowColor = dark ? `rgba(255,70,45,${.6 * pulse})` : `rgba(178,63,44,${.3 * pulse})`;
                    ctx.shadowBlur = 12;
                    ctx.strokeStyle = dark ? "rgba(255,130,100,.4)" : "rgba(178,63,44,.65)";
                    ctx.lineWidth = 2;
                    path(ctx, shape);
                    ctx.stroke();
                    ctx.restore();
                }
                if (hoveredHome === home.id) {
                    ctx.strokeStyle = dark ? "#c9a66b" : "#8a6a32";
                    ctx.lineWidth = 3;
                    path(ctx, shape);
                    ctx.stroke();
                }
            }
            if (!reduced) frame = requestAnimationFrame(draw);
        };
        const start = () => {
            if (!started) {
                started = true;
                frame = requestAnimationFrame(draw);
            }
        };
        image.onload = start;
        if (image.complete && image.naturalWidth) start();
        return () => { active = false; image.onload = null; cancelAnimationFrame(frame); };
    }, [homes, shapes, dark, status, floorRange, hoveredFloor, hoveredHome]);

    function hit(event: React.MouseEvent<HTMLCanvasElement>) {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return null;
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) * 1600 / rect.width;
        const y = (event.clientY - rect.top) * 900 / rect.height;
        for (const shape of shapes) {
            path(ctx, shape);
            if (ctx.isPointInPath(x, y)) return shape.id;
        }
        return null;
    }

    return <canvas ref={ref} className="tower-canvas" width={1600} height={900}
        aria-label="Tower windows; use the floor register to select a home by keyboard"
        onPointerMove={event => onHover(hit(event))} onPointerLeave={() => onHover(null)}
        onClick={event => { const id = hit(event); if (id !== null) onSelect(id); }} />;
}
