import type * as THREE_NS from "three";

export type SceneContext = {
  THREE: typeof THREE_NS;
  renderer: THREE_NS.WebGLRenderer;
  width: number;
  height: number;
};

export type Scene = {
  frame(time: number, delta: number): void;
  resize(width: number, height: number): void;
  pointer?(x: number, y: number): void;
  drag?(dx: number, dy: number): void;
  release?(): void;
  step?(index: number): void;
  dispose(): void;
};

export type SceneFactory = (ctx: SceneContext) => Scene;
