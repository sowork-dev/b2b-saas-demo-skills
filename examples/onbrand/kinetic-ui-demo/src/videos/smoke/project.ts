import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import smoke from './scenes/smoke?scene';

await fontsReady();
export default makeProject({ scenes: [smoke] });
