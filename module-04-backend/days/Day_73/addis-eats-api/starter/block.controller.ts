import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { Public } from './src/auth/public.decorator.js';
import { EventLoopLagService } from './src/event-loop-lag.service.js';
import { calculateCsvWork, type CsvWorkResult } from './csv-work.js';

const DEFAULT_ROWS = 1_000_000;
const MAX_ROWS = 5_000_000;

function parseRows(value?: string): number {
  const rows = value === undefined ? DEFAULT_ROWS : Number(value);
  if (!Number.isSafeInteger(rows) || rows < 1 || rows > MAX_ROWS) {
    throw new BadRequestException(
      `rows must be an integer between 1 and ${MAX_ROWS}.`,
    );
  }

  return rows;
}

@Controller('block')
@Public()
export class BlockController {
  constructor(private readonly eventLoopLag: EventLoopLagService) {}

  @Get('lag')
  lag() {
    return this.eventLoopLag.snapshot();
  }

  @Get('blocking')
  blocking(@Query('rows') rowsQuery?: string): CsvWorkResult {
    return calculateCsvWork(parseRows(rowsQuery));
  }

  @Get('worker')
  worker(@Query('rows') rowsQuery?: string): Promise<CsvWorkResult> {
    const rows = parseRows(rowsQuery);
    const worker = new Worker(join(__dirname, 'csv.worker.js'), {
      workerData: { rows },
    });

    return new Promise((resolve, reject) => {
      let settled = false;
      worker.once('message', (result: CsvWorkResult) => {
        settled = true;
        resolve(result);
      });
      worker.once('error', (error) => {
        settled = true;
        reject(error);
      });
      worker.once('exit', (code) => {
        if (!settled) {
          reject(
            new Error(`CSV worker exited without a result (code ${code}).`),
          );
        }
      });
    });
  }
}
