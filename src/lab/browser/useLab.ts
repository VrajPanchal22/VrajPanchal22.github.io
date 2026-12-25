import { useSyncExternalStore } from "react";
import { initialState, lab } from "./client.ts";

export const useLab = () => useSyncExternalStore(lab.subscribe, lab.getState, () => initialState);
