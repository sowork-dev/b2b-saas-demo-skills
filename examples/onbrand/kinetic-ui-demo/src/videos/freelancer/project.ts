import { makeProject } from '@motion-canvas/core';
import { fontsReady } from '../../kit/theme';
import problem from './scenes/01-problem?scene';
import reveal from './scenes/02-reveal?scene';
import brain from './scenes/03-brain?scene';
import write from './scenes/04-write?scene';
import image from './scenes/05-image?scene';
import schedule from './scenes/06-schedule?scene';
import review from './scenes/07-review?scene';
import end from './scenes/08-end?scene';

await fontsReady();
// Freelancer v2, after the reference film's structure. Timing comes from storyboards/freelancer.md;
// shots 5–14 play real recordings of the production site from reference/recordings.
export default makeProject({ scenes: [problem, reveal, brain, write, image, schedule, review, end] });
