import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import endcard from './scenes/endcard?scene';
import longtitle from './scenes/longtitle?scene';
import highlight from './scenes/highlight?scene';
import parts from './scenes/parts?scene';
import graphics from './scenes/graphics?scene';

await fontsReady();
// Timeline the tests rely on: 0–13 s EndCard, 13–15 s long title, 15–17 s highlight, 17–21.8 s panel/cursor/AI,
// then the last 12.5 s the motion graphics (scenes/graphics.tsx).
export default makeProject({ scenes: [endcard, longtitle, highlight, parts, graphics] });
