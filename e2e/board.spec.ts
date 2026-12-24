import { expect, test } from '@playwright/test';
import { DEMO_CREDENTIALS } from '@cadence/shared';

test('login, create a task, move it, and open insights', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(DEMO_CREDENTIALS.email);
  await page.getByLabel('Password').fill(DEMO_CREDENTIALS.password);
  await page.getByRole('button', { name: 'Enter workspace' }).click();

  await expect(page.getByRole('heading', { name: /Sprint 15/ })).toBeVisible();
  await expect(page.getByRole('region', { name: 'To Do' })).toBeVisible();

  const title = `E2E task ${Date.now()}`;
  await page.getByLabel('New task title').fill(title);
  await page.getByRole('button', { name: 'Add task' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  const review = page.getByRole('region', { name: 'Review' });
  await page.getByRole('heading', { name: title }).click();
  await page.getByLabel('Status').selectOption('review');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(review.getByRole('heading', { name: title })).toBeVisible();

  await page.getByRole('link', { name: 'Insights' }).click();
  await expect(page.getByRole('heading', { name: 'Insights' })).toBeVisible();
  await expect(page.getByTestId('burndown-chart')).toBeVisible();
  await expect(page.getByTestId('velocity-chart')).toBeVisible();
});

test('creates a planned sprint', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Enter workspace' }).click();
  await page.getByRole('link', { name: 'Sprints' }).click();
  await page.getByLabel('Name').fill('Sprint E2E');
  await page.getByRole('button', { name: 'Create sprint' }).click();
  await expect(page.getByRole('heading', { name: 'Sprint E2E' })).toBeVisible();
});
