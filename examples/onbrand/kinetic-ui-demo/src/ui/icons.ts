import facebook from '@phosphor-icons/core/assets/bold/facebook-logo-bold.svg?raw';
import instagram from '@phosphor-icons/core/assets/bold/instagram-logo-bold.svg?raw';
import threads from '@phosphor-icons/core/assets/bold/threads-logo-bold.svg?raw';
import chat from '@phosphor-icons/core/assets/bold/chat-circle-bold.svg?raw';
import { svgUrl, tint } from '../kit/motion/svg';

const raw = { facebook, instagram, threads, chat };
export type IconName = keyof typeof raw;
/** Phosphor icon as an <Img> src, tinted. LINE has no Phosphor glyph, so it uses the chat bubble + label. */
export const icon = (name: IconName, color: string) => svgUrl(tint(raw[name], color));

/** Channel → icon and label, shared by the post, task and plan components. */
export type Channel = 'facebook' | 'instagram' | 'line' | 'threads';
export const CHANNEL: Record<Channel, { label: string; icon: IconName }> = {
  facebook: { label: 'Facebook', icon: 'facebook' },
  instagram: { label: 'Instagram', icon: 'instagram' },
  line: { label: 'LINE', icon: 'chat' },
  threads: { label: 'Threads', icon: 'threads' },
};
