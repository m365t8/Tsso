import type { JobId } from "./types";

/** Bridges DOM UI buttons to the 3D game loop. */
export const commands: {
  enterHome: (() => void) | null;
  exitHome: (() => void) | null;
  mount: (() => void) | null;
  dismount: (() => void) | null;
  startWork: ((jobId: JobId) => void) | null;
  cancelWork: (() => void) | null;
  recover: (() => void) | null;
} = {
  enterHome: null,
  exitHome: null,
  mount: null,
  dismount: null,
  startWork: null,
  cancelWork: null,
  recover: null,
};
