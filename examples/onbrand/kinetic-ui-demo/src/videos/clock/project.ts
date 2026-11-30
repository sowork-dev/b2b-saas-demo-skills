import { makeProject } from '@motion-canvas/core';
import clock from './scenes/clock?scene';

// Test video: shot timing and backgrounds come from tests/fixtures/storyboards/clock.md (tests/clock.test.mjs).
export default makeProject({ scenes: [clock] });
