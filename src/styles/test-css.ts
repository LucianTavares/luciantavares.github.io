// Helpers for the tests that audit the styles. Not part of the site.

export type Declaration = {
  /** Enclosing at-rules, outermost first. */
  atRules: string[];
  /** Enclosing selectors, joined when nested. */
  selector: string;
  property: string;
  value: string;
};

/** Minimal reader of the plain CSS written in this project. */
export function parseCss(css: string): Declaration[] {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const declarations: Declaration[] = [];
  const stack: string[] = [];
  let buffer = '';

  const flush = () => {
    const text = buffer.trim();
    buffer = '';
    const colon = text.indexOf(':');
    if (stack.length === 0 || colon < 0) return;
    declarations.push({
      atRules: stack.filter((prelude) => prelude.startsWith('@')),
      selector: stack.filter((prelude) => !prelude.startsWith('@')).join(' '),
      property: text.slice(0, colon).trim(),
      value: text
        .slice(colon + 1)
        .trim()
        .replace(/\s+/g, ' '),
    });
  };

  for (const [part] of code.matchAll(/"[^"]*"|'[^']*'|[{};]|[^"'{};]+/g)) {
    if (part === '{') {
      stack.push(buffer.trim().replace(/\s+/g, ' '));
      buffer = '';
    } else if (part === '}') {
      flush();
      stack.pop();
    } else if (part === ';') {
      flush();
    } else {
      buffer += part;
    }
  }
  return declarations;
}

const NAMED_COLORS = `aliceblue antiquewhite aqua aquamarine azure beige bisque black
blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral
cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey
darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray
dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod
gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush
lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey
lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab
orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff
peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon
sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen
steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`
  .split(/\s+/)
  .join('|');

const HEX_OR_FUNCTION =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const NAMED = new RegExp(`(?<![\\w-])(?:${NAMED_COLORS})(?![\\w-])`, 'i');

/** Value without the parts that may contain words that are not CSS values. */
function bareValue(value: string): string {
  return value.replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, '').replace(/--[\w-]+/g, '');
}

const describeDeclaration = ({ selector, property, value }: Declaration) =>
  `${selector} { ${property}: ${value} }`;

export function literalColorsInCss(css: string): string[] {
  return parseCss(css)
    .filter(({ value }) => HEX_OR_FUNCTION.test(bareValue(value)) || NAMED.test(bareValue(value)))
    .map(describeDeclaration);
}

export function literalColorsInScript(code: string): string[] {
  const styled = new RegExp(
    `\\b(?:color|background\\w*|fill|stroke|\\w+Color)\\s*[:=]\\s*\\{?\\s*["'\`](?:${NAMED_COLORS})["'\`]`,
    'i',
  );
  return code.split('\n').filter((line) => HEX_OR_FUNCTION.test(line) || styled.test(line));
}

/** Typography, spacing, radius and motion written as literals instead of tokens. */
export function literalScalesInCss(css: string): string[] {
  return parseCss(css)
    .filter(({ property, value }) => {
      const bare = bareValue(value);
      if (property === 'font-family') return !/^(var\(\)|inherit)$/.test(bare);
      if (property === 'font') return bare !== 'inherit';
      if (
        /^(font-size|line-height|letter-spacing|margin|padding|gap|row-gap|column-gap)/.test(
          property,
        )
      ) {
        return /(?<![\w.])-?(?!0(?:px|rem))\d*\.?\d+(?:px|rem|pt)\b/.test(bare);
      }
      if (/radius/.test(property)) return /(?<![\w.])\d*\.?\d+(?:px|rem|em|pt)\b/.test(bare);
      if (/^(transition|animation)/.test(property)) {
        return /(?<![\w.])\d*\.?\d+m?s\b|cubic-bezier|steps\(/.test(bare);
      }
      return false;
    })
    .map(describeDeclaration);
}

const MOTION_ALLOWED = '@media (prefers-reduced-motion: no-preference)';

/** Smooth scrolling, transitions and animations that ignore "reduce motion". */
export function unguardedMotion(css: string): string[] {
  return parseCss(css)
    .filter(({ property, value }) => {
      if (property === 'scroll-behavior') return value !== 'auto';
      return (
        /^(-webkit-)?(transition|animation|view-transition)/.test(property) && value !== 'none'
      );
    })
    .filter(({ atRules }) => !atRules.includes(MOTION_ALLOWED))
    .map(describeDeclaration);
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Not a six digit hex colour: "${hex}"`);
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2.x contrast ratio between two opaque colours. */
export function contrast(first: string, second: string): number {
  const [low = 0, high = 0] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}
