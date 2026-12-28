import * as RTK from '@reduxjs/toolkit';
import * as reduxObservable from 'redux-observable';
import * as rxjs from 'rxjs';
import * as rxjsOperators from 'rxjs/operators';
import * as rxjsTesting from 'rxjs/testing';
import type { SandboxModules } from './core';

/** What task code and tests may `import`; see AGENTS.md § Sandbox test API. */
export const sandboxModules: SandboxModules = {
  rxjs,
  'rxjs/operators': rxjsOperators,
  'rxjs/testing': rxjsTesting,
  '@reduxjs/toolkit': RTK,
  redux: RTK,
  reselect: RTK,
  'redux-observable': reduxObservable,
};
