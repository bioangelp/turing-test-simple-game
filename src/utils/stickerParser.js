// Sticker registry: tag -> image source. Swap `uri` for `require('./x.png')` to use local assets.
const twemoji = (code) => ({
  uri: `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${code}.png`,
});

export const STICKERS = {
  happy: { source: twemoji('1f604'), emoji: '😄' },
  angry: { source: twemoji('1f620'), emoji: '😠' },
  confused: { source: twemoji('1f615'), emoji: '😕' },
  sad: { source: twemoji('1f622'), emoji: '😢' },
  dog: { source: twemoji('1f436'), emoji: '🐶' },
};

const buildRegex = () => new RegExp(`\\[(${Object.keys(STICKERS).join('|')})\\]`, 'gi');

/**
 * Splits a message into text and sticker segments.
 * "hi [happy] there" -> [{type:'text',value:'hi '}, {type:'sticker',value:'happy'}, {type:'text',value:' there'}]
 * Unknown tags (e.g. "[foo]") stay as plain text.
 * @param {string} text
 * @returns {{type: 'text'|'sticker', value: string}[]}
 */
export function parseMessage(text) {
  const input = typeof text === 'string' ? text : '';
  const regex = buildRegex(); // fresh instance: global regexes are stateful
  const segments = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'sticker', value: match[1].toLowerCase() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments.filter((s) => s.type === 'sticker' || s.value.trim().length > 0);
}
