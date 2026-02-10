#!/usr/bin/env node
import { Command } from 'commander';

const program = new Command();

program
  .name('pocketledger')
  .description('A terminal-based personal finance tracker')
  .version('0.1.0');

program.parse();
