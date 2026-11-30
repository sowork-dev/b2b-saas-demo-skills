import { makeScene2D } from '@motion-canvas/2d';
import { all } from '@motion-canvas/core';
import { enter, finish, headline, stage } from '../../../kit/beats';
import { counter, floatingCards, todoRing } from '../../../kit/motion/graphics';
import { colors } from '../../../kit/theme';
import { CHANNEL, Channel, icon } from '../../../ui/icons';
import { shots } from '../shots';

// Five fictional clients' posts, one per card; channel icons float around them.
const POSTS: [string, Channel, string, number, number, number][] = [
  ['山嵐咖啡', 'facebook', '冬日綜合上市，焦糖與烤堅果。', -560, -60, -6],
  ['青禾選物', 'instagram', '手捏陶馬克杯，每一只都不同。', 0, 120, 3],
  ['拾光旅宿', 'line', '這週末，想慢下來嗎？', 560, -40, 5],
  ['晨光烘焙', 'threads', '今天的可頌，出爐了。', -330, 330, 4],
  ['木子設計', 'facebook', '新作品集，下週公開。', 360, 340, -4],
];
const BUBBLES: [Channel, number, number][] = [['facebook', -820, -300], ['instagram', 820, -280], ['line', -820, 260], ['threads', 820, 300], ['instagram', -150, -300], ['facebook', 230, -260]];
const glyph = (ch: Channel) => icon(CHANNEL[ch].icon, colors.ink);

// Shots 1–3 (pain): floating posts from five clients → you, ringed by to-dos → overtime keeps climbing.
export default makeScene2D(function* (view) {
  const st = stage(view, shots, 1, 3);

  yield* enter(st, 1);
  const t1 = headline(st, 1, -440);
  const posts = floatingCards(st.view,
    POSTS.map(([title, ch, line, x, y, rotation]) => ({ title, subtitle: CHANNEL[ch].label, line, icon: glyph(ch), x, y, rotation })),
    BUBBLES.map(([ch, x, y]) => ({ icon: glyph(ch), x, y })));
  yield* all(t1.reveal(0.04), posts.play());
  yield* finish(st, 1, [t1, ...posts.nodes]);

  const t2 = headline(st, 2, -440);
  const ring = todoRing(st.view, '你', ['寫 5 種語氣', '每週排 20 篇', '配圖', '改稿', '成效報表']);
  yield* all(t2.reveal(0.04), ring.play());
  yield* finish(st, 2, [t2, ...ring.nodes]);

  const t3 = headline(st, 3, -440);
  const ot = counter(st.view, { title: '本週工時', rows: ['週一', '週二', '週三', '週四', '週五'], label: '加班', unit: '小時', value: 20 });
  yield* all(t3.reveal(0.04), ot.play(1.8));
  yield* finish(st, 3, [t3, ...ot.nodes]);
});
