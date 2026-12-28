import { createAction, createSlice } from '@reduxjs/toolkit';
import type { RunResult } from './runner/core';

export interface TaskRun {
  running: boolean;
  result?: RunResult;
}

export type SandboxState = Record<string, TaskRun>;

export const runRequested = createAction<{ key: string; code: string }>('sandbox/runRequested');
export const runCancelled = createAction<string>('sandbox/runCancelled');
export const runCompleted = createAction<{ key: string; result: RunResult; at: number }>('sandbox/runCompleted');

const sandboxSlice = createSlice({
  name: 'sandbox',
  initialState: {} as SandboxState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(runRequested, (state, action) => {
        state[action.payload.key] = { ...state[action.payload.key], running: true };
      })
      .addCase(runCancelled, (state, action) => {
        const run = state[action.payload];
        if (run) run.running = false;
      })
      .addCase(runCompleted, (state, action) => {
        state[action.payload.key] = { running: false, result: action.payload.result };
      });
  },
});

export const sandboxReducer = sandboxSlice.reducer;
