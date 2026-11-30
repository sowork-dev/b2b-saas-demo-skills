/** Turn an SVG string into a data URL usable by <Img>. 把 SVG 字串轉成 <Img> 可用的網址。 */
export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Recolour a single-colour SVG (Phosphor icons use currentColor). */
export const tint = (svg: string, color: string) =>
  /currentColor/.test(svg) ? svg.replace(/currentColor/g, color) : svg.replace('<svg ', `<svg fill="${color}" `);
