import chalk from 'chalk';

export interface AggregatedResults {
  leaderboard: Array<{
    rank: number;
    modelId: string;
    modelName: string;
    avgScore: number;
    maxPossibleScore: number;
  }>;
  byCategory: Record<string, {
    avgScore: number;
    maxScore: number;
    topModel: string;
  }>;
  byDifficulty: Record<string, {
    avgScore: number;
    maxScore: number;
    challengeCount: number;
  }>;
  stats: {
    totalModels: number;
    totalRuns: number;
    totalChallenges: number;
    avgScore: number;
    duration?: number;
  };
}

export interface AsciiOptions {
  width?: number;
  useColor?: boolean;
  useEmoji?: boolean;
}

const categoryNames: Record<string, string> = {
  geo: 'Geometric',
  obj: 'Objects',
  dia: 'Diagrams',
  cht: 'Charts',
  arc: 'Architecture',
  inf: 'Infographics',
  abs: 'Abstract',
  ins: 'Instructional',
};

const MEDALS = ['🥇', '🥈', '🥉'];

// Box drawing characters
const BOX = {
  topLeft: '╔',
  topRight: '╗',
  bottomLeft: '╚',
  bottomRight: '╝',
  horizontal: '═',
  vertical: '║',
  leftT: '╠',
  rightT: '╣',
  topT: '╦',
  bottomT: '╩',
  cross: '╬',
};

const BAR = {
  filled: '█',
  empty: '░',
};

// Minimal chalk interface for our needs
type ChalkFn = ((s: string) => string) & {
  bold: (s: string) => string;
};

interface MinimalChalk {
  cyan: ChalkFn;
  bold: (s: string) => string;
  yellow: (s: string) => string;
  white: (s: string) => string;
  green: (s: string) => string;
  gray: (s: string) => string;
  magenta: (s: string) => string;
  hex: (color: string) => (s: string) => string;
}

/**
 * Creates a no-op chalk-like object for when colors are disabled
 */
function createNoColorChalk(): MinimalChalk {
  const identity = (s: string) => s;
  const chainable: ChalkFn = (s: string) => s;
  chainable.bold = identity;
  
  return {
    cyan: chainable,
    bold: identity,
    yellow: identity,
    white: identity,
    green: identity,
    gray: identity,
    magenta: identity,
    hex: () => identity,
  };
}

/**
 * Renders a horizontal bar chart
 */
function renderBar(value: number, max: number, width: number): string {
  if (max <= 0) return BAR.empty.repeat(width);
  const ratio = Math.min(value / max, 1);
  const filledWidth = Math.round(ratio * width);
  const emptyWidth = width - filledWidth;
  return BAR.filled.repeat(filledWidth) + BAR.empty.repeat(emptyWidth);
}

/**
 * Centers text within a given width
 */
function padCenter(text: string, width: number): string {
  const visibleLength = stripAnsi(text).length;
  if (visibleLength >= width) return text;
  const leftPad = Math.floor((width - visibleLength) / 2);
  const rightPad = width - visibleLength - leftPad;
  return ' '.repeat(leftPad) + text + ' '.repeat(rightPad);
}

/**
 * Left-aligns text with right padding
 */
function padRight(text: string, width: number): string {
  const visibleLength = stripAnsi(text).length;
  if (visibleLength >= width) return text;
  return text + ' '.repeat(width - visibleLength);
}

/**
 * Right-aligns text with left padding
 */
function padLeft(text: string, width: number): string {
  const visibleLength = stripAnsi(text).length;
  if (visibleLength >= width) return text;
  return ' '.repeat(width - visibleLength) + text;
}

/**
 * Renders a horizontal line of specified width
 */
function horizontalLine(width: number): string {
  return BOX.horizontal.repeat(width);
}

/**
 * Strips ANSI escape codes from a string for length calculation
 */
function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

/**
 * Creates a boxed line with vertical borders
 */
function boxLine(content: string, width: number, c: MinimalChalk): string {
  const innerWidth = width - 4; // Account for "║ " and " ║"
  const visibleLength = stripAnsi(content).length;
  const padding = innerWidth - visibleLength;
  
  if (padding < 0) {
    // Truncate content if too long
    const truncated = content.slice(0, innerWidth);
    return `${c.cyan(BOX.vertical)} ${truncated} ${c.cyan(BOX.vertical)}`;
  }
  
  return `${c.cyan(BOX.vertical)} ${content}${' '.repeat(padding)} ${c.cyan(BOX.vertical)}`;
}

/**
 * Creates an empty boxed line
 */
function emptyLine(width: number, c: MinimalChalk): string {
  return boxLine('', width, c);
}

/**
 * Creates the top border of the box
 */
function topBorder(width: number, c: MinimalChalk): string {
  return c.cyan(BOX.topLeft + horizontalLine(width - 2) + BOX.topRight);
}

/**
 * Creates the bottom border of the box
 */
function bottomBorder(width: number, c: MinimalChalk): string {
  return c.cyan(BOX.bottomLeft + horizontalLine(width - 2) + BOX.bottomRight);
}

/**
 * Creates a horizontal divider within the box
 */
function divider(width: number, c: MinimalChalk): string {
  return c.cyan(BOX.leftT + horizontalLine(width - 2) + BOX.rightT);
}

/**
 * Creates a thin divider line (using dashes)
 */
function thinDivider(width: number): string {
  return '─'.repeat(width);
}

/**
 * Gets medal emoji for rank (if enabled)
 */
function getMedal(rank: number, useEmoji: boolean): string {
  if (!useEmoji || rank < 1 || rank > 3) return '';
  return MEDALS[rank - 1] + ' ';
}

/**
 * Colorizes rank display
 */
function colorizeRank(rank: number, text: string, c: MinimalChalk): string {
  switch (rank) {
    case 1:
      return c.yellow(text);
    case 2:
      return c.white(text);
    case 3:
      return c.hex('#CD7F32')(text);
    default:
      return text;
  }
}

/**
 * Formats a score value
 */
function formatScore(score: number): string {
  return score.toFixed(2);
}

/**
 * Formats a percentage value
 */
function formatPercent(value: number, max: number): string {
  if (max <= 0) return '0%';
  return Math.round((value / max) * 100) + '%';
}

/**
 * Gets current date in YYYY-MM-DD format
 */
function getCurrentDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Main function to generate ASCII summary
 */
export function generateAsciiSummary(
  aggregated: AggregatedResults,
  options?: AsciiOptions
): string {
  const width = options?.width ?? 80;
  const useColor = options?.useColor ?? true;
  const useEmoji = options?.useEmoji ?? true;

  // Create a color function wrapper that respects the useColor option
  const c: MinimalChalk = useColor ? chalk : createNoColorChalk();

  const lines: string[] = [];
  const innerWidth = width - 4; // Content width inside box

  // Handle empty results
  if (!aggregated.leaderboard || aggregated.leaderboard.length === 0) {
    lines.push(topBorder(width, c));
    lines.push(boxLine(padCenter(c.cyan.bold('LLM DRAWING BENCHMARK RESULTS'), innerWidth), width, c));
    lines.push(divider(width, c));
    lines.push(emptyLine(width, c));
    lines.push(boxLine(padCenter('No benchmark results available', innerWidth), width, c));
    lines.push(emptyLine(width, c));
    lines.push(bottomBorder(width, c));
    return lines.join('\n');
  }

  // === HEADER ===
  lines.push(topBorder(width, c));
  lines.push(boxLine(padCenter(c.cyan.bold('LLM DRAWING BENCHMARK RESULTS'), innerWidth), width, c));
  
  const subtitle = `${getCurrentDate()} • ${aggregated.stats.totalChallenges} challenges`;
  lines.push(boxLine(padCenter(subtitle, innerWidth), width, c));
  
  lines.push(divider(width, c));
  lines.push(emptyLine(width, c));

  // === LEADERBOARD ===
  lines.push(boxLine(c.bold('  LEADERBOARD'), width, c));
  lines.push(boxLine('  ' + thinDivider(innerWidth - 2), width, c));

  // Calculate bar width for leaderboard
  const rankWidth = 4;  // "#1  "
  const medalWidth = useEmoji ? 3 : 0;  // "🥇 " (emoji + space)
  const scoreWidth = 8;  // "  43.35"
  const spacing = 2;
  const nameWidth = 18;
  const barWidth = innerWidth - rankWidth - medalWidth - nameWidth - scoreWidth - spacing - 4;

  const maxScore = aggregated.leaderboard.length > 0 
    ? aggregated.leaderboard[0].maxPossibleScore 
    : 100;

  for (const entry of aggregated.leaderboard) {
    const rankStr = `#${entry.rank}`;
    const medal = getMedal(entry.rank, useEmoji);
    const name = entry.modelName.slice(0, nameWidth);
    const bar = renderBar(entry.avgScore, maxScore, barWidth);
    const score = formatScore(entry.avgScore);

    const coloredBar = c.green(bar.replace(/█/g, BAR.filled).split(BAR.empty)[0]) + 
                       c.gray(bar.split(BAR.filled.repeat(bar.split(BAR.empty)[0]?.length || 0))[1] || '');
    
    // Build the line
    let line = '  ' + colorizeRank(entry.rank, padRight(rankStr, rankWidth), c);
    line += medal;
    line += padRight(name, nameWidth);
    line += renderBarColored(entry.avgScore, maxScore, barWidth, c);
    line += '  ' + c.green(score);

    lines.push(boxLine(line, width, c));
  }

  lines.push(emptyLine(width, c));
  lines.push(divider(width, c));

  // === CATEGORY BREAKDOWN AND STATS (side by side) ===
  const categoryColWidth = Math.floor(innerWidth * 0.6);
  const statsColWidth = innerWidth - categoryColWidth;

  // Headers
  const categoryHeader = padRight(c.bold('  CATEGORY BREAKDOWN'), categoryColWidth);
  const statsHeader = c.bold('STATS');
  lines.push(boxLine(categoryHeader + statsHeader, width, c));

  const categoryDivider = padRight('  ' + thinDivider(categoryColWidth - 4), categoryColWidth);
  const statsDivider = thinDivider(statsColWidth - 2);
  lines.push(boxLine(categoryDivider + statsDivider, width, c));

  // Get categories and stats
  const categories = Object.entries(aggregated.byCategory);
  const statsLines = [
    `Models:     ${aggregated.stats.totalModels}`,
    `Challenges: ${aggregated.stats.totalChallenges}`,
    `Runs:       ${aggregated.stats.totalRuns}`,
    `Avg Score:  ${formatScore(aggregated.stats.avgScore)}`,
  ];

  if (aggregated.stats.duration !== undefined) {
    statsLines.push(`Duration:   ${Math.round(aggregated.stats.duration)}s`);
  }

  // Calculate category bar width
  const catCodeWidth = 4;
  const catNameWidth = 12;
  const catBarWidth = 10;
  const catPercentWidth = 5;
  const catLineWidth = catCodeWidth + catNameWidth + catBarWidth + catPercentWidth + 2;

  const maxRows = Math.max(categories.length, statsLines.length);

  for (let i = 0; i < maxRows; i++) {
    let catPart = '';
    let statsPart = '';

    // Category part
    if (i < categories.length) {
      const [code, data] = categories[i];
      const fullName = categoryNames[code] || code;
      const percent = formatPercent(data.avgScore, data.maxScore);
      
      catPart = '  ' + 
        c.magenta(padRight(code, catCodeWidth)) +
        padRight(fullName, catNameWidth) +
        renderBarColored(data.avgScore, data.maxScore, catBarWidth, c) +
        '  ' + padLeft(percent, catPercentWidth - 2);
    }

    // Stats part
    if (i < statsLines.length) {
      statsPart = statsLines[i];
    }

    const line = padRight(catPart, categoryColWidth) + statsPart;
    lines.push(boxLine(line, width, c));
  }

  // === DIFFICULTY BREAKDOWN (if available) ===
  const difficulties = Object.entries(aggregated.byDifficulty);
  if (difficulties.length > 0) {
    lines.push(emptyLine(width, c));
    lines.push(boxLine(c.bold('  DIFFICULTY BREAKDOWN'), width, c));
    lines.push(boxLine('  ' + thinDivider(innerWidth - 2), width, c));

    const difficultyLabels: Record<string, string> = {
      esy: 'Easy',
      med: 'Medium',
      hrd: 'Hard',
    };

    for (const [code, data] of difficulties) {
      const label = difficultyLabels[code] || code;
      const percent = formatPercent(data.avgScore, data.maxScore);
      const challengeInfo = `(${data.challengeCount} challenges)`;
      
      const line = '  ' +
        padRight(label, 10) +
        renderBarColored(data.avgScore, data.maxScore, 20, c) +
        '  ' + padRight(percent, 5) +
        c.gray(challengeInfo);
      
      lines.push(boxLine(line, width, c));
    }
  }

  lines.push(emptyLine(width, c));
  lines.push(bottomBorder(width, c));

  return lines.join('\n');
}

/**
 * Renders a colored bar with filled portion in green and empty in gray
 */
function renderBarColored(value: number, max: number, width: number, c: MinimalChalk): string {
  if (max <= 0) return c.gray(BAR.empty.repeat(width));
  const ratio = Math.min(value / max, 1);
  const filledWidth = Math.round(ratio * width);
  const emptyWidth = width - filledWidth;
  return c.green(BAR.filled.repeat(filledWidth)) + c.gray(BAR.empty.repeat(emptyWidth));
}

export default generateAsciiSummary;
