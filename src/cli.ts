#!/usr/bin/env node

import 'dotenv/config';
import { Command } from 'commander';
import { loadConfig, getModelById, getEnabledModels } from './config/index.js';
import { challenges, getChallengeById } from './challenges/index.js';
import { runBenchmark } from './runner/index.js';
import { generateMarkdownReport, generateJsonReport, generateAsciiSummary, aggregateResults } from './reporter/index.js';
import { printHeader, printConfig, printLeaderboard, printComplete } from './utils/progress.js';
import type { BenchmarkOptions } from './types/index.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('llm-draw-bench')
  .description('CLI benchmark for testing LLM drawing capabilities')
  .version('0.1.0');

program
  .command('run')
  .description('Run the drawing benchmark')
  .option('-m, --models <models...>', 'Models to benchmark (e.g., gpt4o claude-sonnet)')
  .option('-c, --challenges <challenges...>', 'Specific challenge IDs to run')
  .option('--categories <categories...>', 'Challenge categories to include (geo, obj, dia, abs, ins)')
  .option('--difficulties <difficulties...>', 'Difficulty levels to include (esy, med, hrd)')
  .option('-r, --runs <number>', 'Number of runs per challenge', '3')
  .option('-j, --judges <judges...>', 'Judge models to use')
  .option('-o, --output <path>', 'Output directory for results', './results')
  .option('-v, --verbose', 'Verbose output', false)
  .option('--no-ascii', 'Disable ASCII summary infographic')
  .option('--no-color', 'Disable colors in ASCII summary')
  .action(async (options) => {
    const config = loadConfig();
    
    // Determine which models to run
    let modelIds: string[];
    if (options.models && options.models.length > 0) {
      modelIds = options.models;
    } else {
      modelIds = getEnabledModels(config).map(m => m.id);
    }
    
    // Validate models exist
    for (const id of modelIds) {
      if (!getModelById(config, id)) {
        console.error(chalk.red(`Error: Unknown model "${id}"`));
        console.error(chalk.dim('Available models:'), config.models.map(m => m.id).join(', '));
        process.exit(1);
      }
    }
    
    // Determine which challenges to run
    let selectedChallenges = [...challenges];
    
    if (options.challenges && options.challenges.length > 0) {
      selectedChallenges = options.challenges
        .map((id: string) => getChallengeById(id))
        .filter(Boolean);
    } else {
      if (options.categories && options.categories.length > 0) {
        selectedChallenges = selectedChallenges.filter(c => 
          options.categories.includes(c.category)
        );
      }
      if (options.difficulties && options.difficulties.length > 0) {
        selectedChallenges = selectedChallenges.filter(c => 
          options.difficulties.includes(c.difficulty)
        );
      }
    }
    
    if (selectedChallenges.length === 0) {
      console.error(chalk.red('Error: No challenges match the specified criteria'));
      process.exit(1);
    }
    
    const benchmarkOptions: BenchmarkOptions = {
      models: modelIds,
      challenges: selectedChallenges.map(c => c.id),
      runs: parseInt(options.runs, 10),
      judges: options.judges || config.defaults.judges,
      output: options.output || config.defaults.output,
      verbose: options.verbose,
    };
    
    printHeader('LLM Drawing Benchmark', 'v0.1.0 MVB');
    printConfig({
      models: benchmarkOptions.models,
      challenges: selectedChallenges.length,
      runs: benchmarkOptions.runs,
      judges: benchmarkOptions.judges,
      output: benchmarkOptions.output,
    });
    
    try {
      const startTime = Date.now();
      const results = await runBenchmark(config, benchmarkOptions, selectedChallenges);
      const duration = (Date.now() - startTime) / 1000; // seconds
      
      // Print ASCII summary infographic (unless disabled)
      if (options.ascii !== false) {
        const aggregated = aggregateResults(results, duration);
        const asciiSummary = generateAsciiSummary(aggregated, {
          useColor: options.color !== false,
          useEmoji: true,
        });
        console.log('\n' + asciiSummary + '\n');
      } else {
        // Fallback to simple leaderboard
        printLeaderboard(results.leaderboard);
      }
      
      // Generate reports
      const jsonPath = await generateJsonReport(results, benchmarkOptions.output);
      const mdPath = await generateMarkdownReport(results, benchmarkOptions.output);
      
      printComplete(benchmarkOptions.output, jsonPath, mdPath);
    } catch (error) {
      console.error(chalk.red('\nBenchmark failed:'), error);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List available models and challenges')
  .option('--models', 'List available models')
  .option('--challenges', 'List available challenges')
  .action((options) => {
    const config = loadConfig();
    
    if (options.models || (!options.models && !options.challenges)) {
      console.log(chalk.bold('\nAvailable Models:'));
      console.log(chalk.dim('─'.repeat(40)));
      for (const model of config.models) {
        const status = model.enabled ? chalk.green('✓') : chalk.red('✗');
        console.log(`  ${status} ${chalk.white(model.id)} ${chalk.dim(`(${model.provider}/${model.model})`)}`);
      }
      console.log('');
    }
    
    if (options.challenges || (!options.models && !options.challenges)) {
      console.log(chalk.bold('Available Challenges:'));
      console.log(chalk.dim('─'.repeat(60)));
      
      const diffColors: Record<string, (s: string) => string> = {
        esy: chalk.green,
        med: chalk.yellow,
        hrd: chalk.red,
      };
      const diffNames: Record<string, string> = {
        esy: 'Easy',
        med: 'Medium',
        hrd: 'Hard',
      };
      
      for (const challenge of challenges) {
        const diffColor = diffColors[challenge.difficulty] || chalk.white;
        const diffName = diffNames[challenge.difficulty];
        console.log(
          `  ${chalk.cyan(challenge.id)} ${diffColor(`[${diffName}]`.padEnd(10))} ${chalk.dim('"')}${challenge.prompt}${chalk.dim('"')}`
        );
      }
      console.log('');
    }
  });

program
  .command('init')
  .description('Create a sample configuration file')
  .action(() => {
    const sampleConfig = {
      apiKeys: {
        openai: 'sk-your-openai-key',
        anthropic: 'sk-ant-your-anthropic-key',
        google: 'your-google-api-key',
        openrouter: 'sk-or-your-openrouter-key',
      },
      whiteboard: {
        baseUrl: 'https://whiteboard-75tz.onrender.com',
      },
      defaults: {
        runs: 3,
        judges: ['gpt4o', 'claude-sonnet', 'gemini-pro'],
        output: './results',
      },
      models: [
        { id: 'gpt4o', provider: 'openai', model: 'gpt-4o', enabled: true },
        { id: 'gpt4o-mini', provider: 'openai', model: 'gpt-4o-mini', enabled: true },
        { id: 'claude-sonnet', provider: 'anthropic', model: 'claude-sonnet-4-20250514', enabled: true },
        { id: 'claude-haiku', provider: 'anthropic', model: 'claude-3-5-haiku-20241022', enabled: true },
        { id: 'gemini-pro', provider: 'google', model: 'gemini-1.5-pro', enabled: true },
        { id: 'gemini-flash', provider: 'google', model: 'gemini-1.5-flash', enabled: true },
        // OpenRouter models - access many models with one API key
        { id: 'or-gpt4o', provider: 'openrouter', model: 'openai/gpt-4o', enabled: false },
        { id: 'or-claude-sonnet', provider: 'openrouter', model: 'anthropic/claude-sonnet-4', enabled: false },
        { id: 'or-llama-70b', provider: 'openrouter', model: 'meta-llama/llama-3.3-70b-instruct', enabled: false },
        { id: 'or-mistral-large', provider: 'openrouter', model: 'mistralai/mistral-large-2411', enabled: false },
        { id: 'or-deepseek-chat', provider: 'openrouter', model: 'deepseek/deepseek-chat', enabled: false },
        { id: 'or-qwen-72b', provider: 'openrouter', model: 'qwen/qwen-2.5-72b-instruct', enabled: false },
      ],
    };
    
    console.log(chalk.bold('\nSample configuration file (.llm-draw-bench.json):\n'));
    console.log(chalk.cyan(JSON.stringify(sampleConfig, null, 2)));
    console.log('');
    console.log(chalk.dim('Copy this to ~/.llm-draw-bench.json or ./.llm-draw-bench.json and add your API keys.'));
    console.log(chalk.dim('OpenRouter (https://openrouter.ai) lets you access many models with a single API key.'));
    console.log('');
  });

program.parse();
