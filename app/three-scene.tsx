"use client";
import dynamic from "next/dynamic";
const Scene = dynamic(() => import("@/components/uno-card-3d"), { ssr: false, loading: () => <div className="scene-loading" aria-label="Memuat kartu 3D" /> });
export default function ThreeScene() { return <Scene />; }
