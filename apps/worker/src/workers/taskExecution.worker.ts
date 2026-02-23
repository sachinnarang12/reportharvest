import { Job } from 'bullmq';
import { chromium, Browser, Page } from 'playwright';
import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '@reportharvest/database';
import { env } from '@reportharvest/config';
import { logger } from '../utils/logger';

export interface TaskExecutionJobData {
  taskRunId: string;
  taskId: string;
  portalId: string;
  organizationId: string;
}

interface StepResult {
  stepIndex: number;
  description: string;
  status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  executedAt: string;
  durationMs: number;
  errorMessage?: string;
  extractedData?: string;
}

export async function taskExecutionProcessor(job: Job<TaskExecutionJobData>): Promise<void> {
  const { taskRunId, taskId, portalId } = job.data;

  logger.info(`Processing task execution:`, { taskRunId, taskId, portalId });

  let browser: Browser | null = null;

  try {
    // Mark as running
    await prisma.taskRun.update({
      where: { id: taskRunId },
      data: { status: 'RUNNING', startedAt: new Date() },
    });

    // Fetch task and portal
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    const portal = await prisma.portal.findUnique({ where: { id: portalId } });

    if (!task || !portal) {
      throw new Error('Task or portal not found');
    }

    const steps = task.structuredSteps as Array<{
      order: number;
      type: string;
      description: string;
      selector?: string;
      value?: string;
      waitForSelector?: string;
      waitTimeMs?: number;
    }>;

    // Launch browser
    browser = await chromium.launch({
      headless: env.PLAYWRIGHT_HEADLESS,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    });

    const page = await context.newPage();
    page.setDefaultTimeout(env.PLAYWRIGHT_TIMEOUT_MS);

    const stepResults: StepResult[] = [];
    const startTime = Date.now();

    if (steps && steps.length > 0) {
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const stepStart = Date.now();

        try {
          await executeStep(page, step);

          stepResults.push({
            stepIndex: i,
            description: step.description,
            status: 'SUCCESS',
            executedAt: new Date().toISOString(),
            durationMs: Date.now() - stepStart,
          });

          await job.updateProgress(Math.round(((i + 1) / steps.length) * 100));
        } catch (err) {
          const error = err as Error;
          stepResults.push({
            stepIndex: i,
            description: step.description,
            status: 'FAILED',
            executedAt: new Date().toISOString(),
            durationMs: Date.now() - stepStart,
            errorMessage: error.message,
          });

          logger.error(`Step ${i} failed:`, { step: step.description, error: error.message });
          break;
        }
      }
    } else {
      await executeWithAI(page, task.plainTextInstructions, portal.url, stepResults, job);
    }

    const durationMs = Date.now() - startTime;
    const hasFailed = stepResults.some(r => r.status === 'FAILED');

    await prisma.taskRun.update({
      where: { id: taskRunId },
      data: {
        status: hasFailed ? 'FAILED' : 'COMPLETED',
        completedAt: new Date(),
        durationMs,
        stepResults: stepResults as any,
        errorMessage: hasFailed
          ? stepResults.find(r => r.status === 'FAILED')?.errorMessage
          : undefined,
      },
    });

    logger.info(`Task execution ${hasFailed ? 'failed' : 'completed'}:`, { taskRunId, durationMs });
  } catch (error) {
    const err = error as Error;
    logger.error(`Task execution failed:`, { taskRunId, error: err.message });

    await prisma.taskRun.update({
      where: { id: taskRunId },
      data: {
        status: 'FAILED',
        completedAt: new Date(),
        errorMessage: err.message,
        errorStack: err.stack,
      },
    });

    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

async function executeStep(page: Page, step: {
  type: string;
  selector?: string;
  value?: string;
  waitForSelector?: string;
  waitTimeMs?: number;
  description: string;
}): Promise<void> {
  if (step.waitForSelector) {
    await page.waitForSelector(step.waitForSelector);
  }

  switch (step.type) {
    case 'NAVIGATE':
      await page.goto(step.value || '', { waitUntil: 'networkidle' });
      break;
    case 'CLICK':
      if (step.selector) await page.click(step.selector);
      break;
    case 'TYPE':
      if (step.selector && step.value) await page.fill(step.selector, step.value);
      break;
    case 'SELECT':
      if (step.selector && step.value) await page.selectOption(step.selector, step.value);
      break;
    case 'WAIT':
      if (step.waitTimeMs) await page.waitForTimeout(step.waitTimeMs);
      else if (step.selector) await page.waitForSelector(step.selector);
      break;
    case 'SCREENSHOT':
      await page.screenshot({ path: `screenshot-${Date.now()}.png`, fullPage: true });
      break;
    case 'EXTRACT':
      if (step.selector) await page.textContent(step.selector);
      break;
    case 'DOWNLOAD':
      if (step.selector) {
        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.click(step.selector),
        ]);
        await download.saveAs(`./storage/downloads/${download.suggestedFilename()}`);
      }
      break;
    case 'VERIFY':
      if (step.selector) {
        const element = await page.$(step.selector);
        if (!element) throw new Error(`Verification failed: ${step.selector} not found`);
      }
      break;
    default:
      logger.warn(`Unknown step type: ${step.type}`);
  }
}

async function executeWithAI(
  page: Page,
  instructions: string,
  portalUrl: string,
  stepResults: StepResult[],
  job: Job,
): Promise<void> {
  if (!env.CLAUDE_API_KEY) {
    const stepStart = Date.now();
    await page.goto(portalUrl, { waitUntil: 'networkidle' });
    stepResults.push({
      stepIndex: 0,
      description: `Navigated to ${portalUrl}`,
      status: 'SUCCESS',
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - stepStart,
    });
    stepResults.push({
      stepIndex: 1,
      description: 'AI execution requires CLAUDE_API_KEY to be configured',
      status: 'SKIPPED',
      executedAt: new Date().toISOString(),
      durationMs: 0,
    });
    return;
  }

  const anthropic = new Anthropic({ apiKey: env.CLAUDE_API_KEY });

  const navStart = Date.now();
  await page.goto(portalUrl, { waitUntil: 'networkidle' });
  stepResults.push({
    stepIndex: 0,
    description: `Navigated to ${portalUrl}`,
    status: 'SUCCESS',
    executedAt: new Date().toISOString(),
    durationMs: Date.now() - navStart,
  });

  const pageTitle = await page.title();
  const pageText = await page.evaluate(() => document.body.innerText.substring(0, 3000));

  const response = await anthropic.messages.create({
    model: env.CLAUDE_MODEL,
    max_tokens: env.CLAUDE_MAX_TOKENS,
    messages: [{
      role: 'user',
      content: `You are a browser automation assistant. Given these task instructions and page context, provide a JSON array of steps.

Task: ${instructions}

Current page: ${portalUrl}
Title: ${pageTitle}
Content (truncated): ${pageText}

Respond with ONLY a JSON array. Each action: {"type": "click"|"type"|"navigate"|"wait"|"extract", "selector": "CSS selector", "value": "value if needed", "description": "what this does"}`,
    }],
  });

  const content = response.content[0];
  if (content.type !== 'text') return;

  try {
    const jsonMatch = content.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      stepResults.push({
        stepIndex: 1,
        description: 'AI could not determine automation steps',
        status: 'FAILED',
        executedAt: new Date().toISOString(),
        durationMs: 0,
        errorMessage: 'Could not parse AI response',
      });
      return;
    }

    const aiSteps = JSON.parse(jsonMatch[0]);

    for (let i = 0; i < aiSteps.length; i++) {
      const step = aiSteps[i];
      const stepStart = Date.now();

      try {
        await executeStep(page, {
          type: step.type.toUpperCase(),
          selector: step.selector,
          value: step.value,
          description: step.description,
        });

        stepResults.push({
          stepIndex: i + 1,
          description: step.description,
          status: 'SUCCESS',
          executedAt: new Date().toISOString(),
          durationMs: Date.now() - stepStart,
        });

        await job.updateProgress(Math.round(((i + 1) / aiSteps.length) * 100));
      } catch (err) {
        const error = err as Error;
        stepResults.push({
          stepIndex: i + 1,
          description: step.description,
          status: 'FAILED',
          executedAt: new Date().toISOString(),
          durationMs: Date.now() - stepStart,
          errorMessage: error.message,
        });
        break;
      }
    }
  } catch (err) {
    const error = err as Error;
    stepResults.push({
      stepIndex: 1,
      description: 'Failed to parse AI response',
      status: 'FAILED',
      executedAt: new Date().toISOString(),
      durationMs: 0,
      errorMessage: error.message,
    });
  }
}
