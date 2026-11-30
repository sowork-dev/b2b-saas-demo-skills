import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import latin from './scenes/latin?scene';

await fontsReady();
export default makeProject({ scenes: [latin] });
