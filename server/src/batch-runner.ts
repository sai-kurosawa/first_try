import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { SendReminderMailBatchService } from './batch/send-reminder-mail-batch.service';
import { CreateSessionBatchService } from './batch/create-session-batch.service';
import { CleanupUnusedFilesBatchService } from './batch/cleanup-unused-files-batch.service';
import { CompletePastReservationsBatchService } from './batch/complete-past-reservations-batch.service';
import { SeedHolidayBatchService } from './batch/seed-holiday-batch.service';
import { SeedMailTemplateBatchService } from './batch/seed-mail-template-batch.service';

const BATCH_COMMANDS = [
  'send-reminder-mail',
  'create-sessions',
  'cleanup-unused-files',
  'complete-past-reservations',
  'seed-holiday',
  'seed-mail-template',
] as const;
type BatchCommand = (typeof BATCH_COMMANDS)[number];

function printUsage(): void {
  const usage = [
    'Usage: node dist/batch-runner.js <command> [options]',
    '',
    'Commands:',
    '  send-reminder-mail           Send reminder emails for upcoming reservations',
    '  create-sessions              Generate session slots from active schedules',
    '  cleanup-unused-files         Find and move unreferenced files to backup',
    '  complete-past-reservations   Auto-complete reservations with past session end time',
    '  seed-holiday                 Seed Japanese holidays for all organizations/stores',
    '  seed-mail-template           Seed default mail templates for all organizations/stores',
    '',
    'Options:',
    '  --no-dry-run             (cleanup-unused-files only) Actually move files instead of listing',
    '',
    'Examples:',
    '  node dist/batch-runner.js send-reminder-mail',
    '  node dist/batch-runner.js create-sessions',
    '  node dist/batch-runner.js cleanup-unused-files',
    '  node dist/batch-runner.js cleanup-unused-files --no-dry-run',
    '  node dist/batch-runner.js complete-past-reservations',
    '  node dist/batch-runner.js seed-holiday',
    '  node dist/batch-runner.js seed-mail-template',
  ];
  // eslint-disable-next-line no-console
  console.log(usage.join('\n'));
}

export function parseArgs(argv: string[]): { command: BatchCommand; noDryRun: boolean } | null {
  const args = argv.slice(2);

  if (args.length === 0) {
    return null;
  }

  const command = args[0];
  if (!BATCH_COMMANDS.includes(command as BatchCommand)) {
    return null;
  }

  const noDryRun = args.includes('--no-dry-run');

  return { command: command as BatchCommand, noDryRun };
}

async function runBatch(): Promise<void> {
  const parsed = parseArgs(process.argv);

  if (!parsed) {
    printUsage();
    process.exit(1);
  }

  const logger = new Logger('BatchRunner');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    let result: unknown;

    switch (parsed.command) {
      case 'send-reminder-mail': {
        const service = app.get(SendReminderMailBatchService);
        result = await service.execute();
        break;
      }
      case 'create-sessions': {
        const service = app.get(CreateSessionBatchService);
        result = await service.execute();
        break;
      }
      case 'cleanup-unused-files': {
        const dryRun = !parsed.noDryRun;
        const service = app.get(CleanupUnusedFilesBatchService);
        result = await service.execute(dryRun);
        break;
      }
      case 'complete-past-reservations': {
        const service = app.get(CompletePastReservationsBatchService);
        result = await service.execute();
        break;
      }
      case 'seed-holiday': {
        const service = app.get(SeedHolidayBatchService);
        result = await service.execute();
        break;
      }
      case 'seed-mail-template': {
        const service = app.get(SeedMailTemplateBatchService);
        result = await service.execute();
        break;
      }
    }

    // eslint-disable-next-line no-console
    console.log(JSON.stringify(result, null, 2));
    logger.log(`Batch "${parsed.command}" completed successfully`);
  } catch (error) {
    logger.error(
      `Batch "${parsed.command}" failed`,
      error instanceof Error ? error.stack : String(error),
    );
    process.exit(1);
  } finally {
    await app.close();
  }
}

/* istanbul ignore next */
if (require.main === module) {
  runBatch();
}
