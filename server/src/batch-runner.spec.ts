import { parseArgs } from './batch-runner';

describe('parseArgs', () => {
  it('should return null when no arguments are provided', () => {
    const result = parseArgs(['node', 'batch-runner.js']);
    expect(result).toBeNull();
  });

  it('should return null for unknown command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'unknown-command']);
    expect(result).toBeNull();
  });

  it('should parse send-reminder-mail command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'send-reminder-mail']);
    expect(result).toEqual({ command: 'send-reminder-mail', noDryRun: false });
  });

  it('should parse create-sessions command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'create-sessions']);
    expect(result).toEqual({ command: 'create-sessions', noDryRun: false });
  });

  it('should parse cleanup-unused-files command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'cleanup-unused-files']);
    expect(result).toEqual({ command: 'cleanup-unused-files', noDryRun: false });
  });

  it('should parse complete-past-reservations command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'complete-past-reservations']);
    expect(result).toEqual({ command: 'complete-past-reservations', noDryRun: false });
  });

  it('should parse seed-holiday command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'seed-holiday']);
    expect(result).toEqual({ command: 'seed-holiday', noDryRun: false });
  });

  it('should parse seed-mail-template command', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'seed-mail-template']);
    expect(result).toEqual({ command: 'seed-mail-template', noDryRun: false });
  });

  it('should parse --no-dry-run flag for cleanup-unused-files', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'cleanup-unused-files', '--no-dry-run']);
    expect(result).toEqual({ command: 'cleanup-unused-files', noDryRun: true });
  });

  it('should parse --no-dry-run flag even for other commands', () => {
    const result = parseArgs(['node', 'batch-runner.js', 'send-reminder-mail', '--no-dry-run']);
    expect(result).toEqual({ command: 'send-reminder-mail', noDryRun: true });
  });
});
