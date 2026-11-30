import { loadShots } from '../../kit/storyboard';
import md from '../../../storyboards/freelancer.md?raw';

/** Shot timings, text, voice-over and steps for this video, read from storyboards/freelancer.md. */
export const shots = loadShots(md);
