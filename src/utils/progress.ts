import ora, { Ora } from 'ora';
import cliProgress from 'cli-progress';
import chalk from 'chalk';

export interface ProgressContext {
  totalModels: number;
  totalChallenges: number;
  totalRuns: number;
  currentModel: number;
  currentChallenge: number;
  currentRun: number;
}

export class BenchmarkProgress {
  private bar: cliProgress.SingleBar;
  private spinner: Ora | null = null;
  private verbose: boolean;
  private totalSteps: number;
  private currentStep: number = 0;

  constructor(
    totalModels: number,
    totalChallenges: number,
    runsPerChallenge: number,
    verbose: boolean = false
  ) {
    this.verbose = verbose;
    this.totalSteps = totalModels * totalChallenges * runsPerChallenge;

    this.bar = new cliProgress.SingleBar({
      format: `${chalk.cyan('Progress')} |${chalk.cyan('{bar}')}| {percentage}% | {value}/{total} runs | {task}`,
      barCompleteChar: '\u2588',
      barIncompleteChar: '\u2591',
      hideCursor: true,
      clearOnComplete: false,
    });
  }

  start(): void {
    console.log('');
    this.bar.start(this.totalSteps, 0, { task: 'Starting...' });
  }

  startModel(modelId: string): void {
    this.bar.update({ task: `Model: ${modelId}` });
    if (this.verbose) {
      this.bar.stop();
      console.log(chalk.bold.blue(`\n  Model: ${modelId}`));
      this.bar.start(this.totalSteps, this.currentStep, { task: `Model: ${modelId}` });
    }
  }

  startChallenge(challengeId: string, prompt: string): void {
    const shortPrompt = prompt.length > 30 ? prompt.substring(0, 27) + '...' : prompt;
    this.bar.update({ task: `${challengeId}: "${shortPrompt}"` });
    if (this.verbose) {
      this.bar.stop();
      console.log(chalk.dim(`    Challenge: ${challengeId}`));
      this.bar.start(this.totalSteps, this.currentStep, { task: `${challengeId}` });
    }
  }

  startRun(runNumber: number): void {
    if (this.verbose) {
      this.spinner = ora({
        text: `Run ${runNumber}: Generating drawing...`,
        indent: 6,
      }).start();
    }
  }

  updateRun(runNumber: number, status: string): void {
    if (this.spinner) {
      this.spinner.text = `Run ${runNumber}: ${status}`;
    }
  }

  completeRun(runNumber: number, score: number, url: string): void {
    this.currentStep++;
    this.bar.update(this.currentStep);

    if (this.spinner) {
      this.spinner.succeed(
        `Run ${runNumber}: Score ${chalk.green(score.toFixed(2))} - ${chalk.dim(url)}`
      );
      this.spinner = null;
    }
  }

  failRun(runNumber: number, error: string): void {
    this.currentStep++;
    this.bar.update(this.currentStep);

    if (this.spinner) {
      this.spinner.fail(`Run ${runNumber}: ${chalk.red(error)}`);
      this.spinner = null;
    }
  }

  completeChallenge(challengeId: string, avgScore: number, bestRunUrl: string): void {
    if (this.verbose) {
      console.log(
        chalk.dim(`      Avg: ${chalk.yellow(avgScore.toFixed(2))} | Best: ${bestRunUrl}`)
      );
    }
  }

  completeModel(modelId: string, totalScore: number, consistency: number): void {
    if (this.verbose) {
      this.bar.stop();
      console.log(
        chalk.bold.green(
          `  ${modelId} complete: Score ${totalScore.toFixed(2)} | Consistency ${(consistency * 100).toFixed(1)}%`
        )
      );
      this.bar.start(this.totalSteps, this.currentStep, { task: 'Continuing...' });
    }
  }

  stop(): void {
    this.bar.stop();
  }

  complete(): void {
    this.bar.update(this.totalSteps, { task: 'Complete!' });
    this.bar.stop();
    console.log('');
  }
}

/**
 * Simple spinner for one-off operations
 */
export function createSpinner(text: string): Ora {
  return ora(text).start();
}

/**
 * Print a styled header
 */
export function printHeader(title: string, subtitle?: string): void {
  console.log('');
  console.log(chalk.bold.cyan('═'.repeat(50)));
  console.log(chalk.bold.white(`  ${title}`));
  if (subtitle) {
    console.log(chalk.dim(`  ${subtitle}`));
  }
  console.log(chalk.bold.cyan('═'.repeat(50)));
  console.log('');
}

/**
 * Print benchmark configuration summary
 */
export function printConfig(config: {
  models: string[];
  challenges: number;
  runs: number;
  judges: string[];
  output: string;
}): void {
  console.log(chalk.bold('Configuration:'));
  console.log(`  ${chalk.dim('Models:')}     ${config.models.join(', ')}`);
  console.log(`  ${chalk.dim('Challenges:')} ${config.challenges}`);
  console.log(`  ${chalk.dim('Runs:')}       ${config.runs} per challenge`);
  console.log(`  ${chalk.dim('Judges:')}     ${config.judges.join(', ')}`);
  console.log(`  ${chalk.dim('Output:')}     ${config.output}`);
  console.log('');
}

/**
 * Print final leaderboard
 */
export function printLeaderboard(
  leaderboard: Array<{ rank: number; model: string; totalScore: number; consistency: number }>
): void {
  console.log(chalk.bold('\nLeaderboard:'));
  console.log(chalk.dim('─'.repeat(50)));
  console.log(
    `  ${chalk.dim('Rank')}  ${chalk.dim('Model'.padEnd(20))} ${chalk.dim('Score'.padStart(10))} ${chalk.dim('Consistency')}`
  );
  console.log(chalk.dim('─'.repeat(50)));

  for (const entry of leaderboard) {
    const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : '  ';
    const scoreColor = entry.rank === 1 ? chalk.green : entry.rank === 2 ? chalk.yellow : chalk.white;
    console.log(
      `  ${medal} ${entry.rank}  ${entry.model.padEnd(20)} ${scoreColor(entry.totalScore.toFixed(2).padStart(10))} ${(entry.consistency * 100).toFixed(1)}%`
    );
  }
  console.log(chalk.dim('─'.repeat(50)));
}

/**
 * Print completion message
 */
export function printComplete(outputDir: string, jsonPath: string, mdPath: string): void {
  console.log('');
  console.log(chalk.bold.green('Benchmark complete!'));
  console.log('');
  console.log(chalk.dim('Results saved to:'));
  console.log(`  ${chalk.cyan('JSON:')}     ${jsonPath}`);
  console.log(`  ${chalk.cyan('Markdown:')} ${mdPath}`);
  console.log('');
}
