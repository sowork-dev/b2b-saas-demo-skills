import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import frame from './scenes/frame?scene';

await fontsReady();
// Test video: the fixed frame, subtitles and progress bar driven by tests/fixtures/storyboards/frame.md.
export default makeProject({ scenes: [frame] });
