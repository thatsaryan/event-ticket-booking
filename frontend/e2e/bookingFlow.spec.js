import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.resolve(__dirname, '../../docs/screenshots');

test.describe('Event Ticket Booking End-to-End Flow', () => {
  test.beforeAll(() => {
    execSync('node src/db/resetForE2E.js', {
      cwd: path.resolve(__dirname, '../../backend'),
      env: { ...process.env, NODE_ENV: 'test' },
      stdio: 'inherit',
    });
  });

  test('Admin creates event & adds seats, User registers, searches, books, views, and cancels booking', async ({
    page,
  }) => {
    // 1. Admin Login
    await page.goto('/login');
    await page.screenshot({ path: path.join(screenshotsDir, '01-login.png'), fullPage: true });

    await page.getByLabel('Email Address').fill('admin@example.com');
    await page.getByLabel('Password').fill('Admin@Password123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText('Administrator Dashboard')).toBeVisible();

    // 2. Admin creates an upcoming event
    const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const localDateInput = `${futureDate.getFullYear()}-${pad(futureDate.getMonth() + 1)}-${pad(
      futureDate.getDate()
    )}T18:00`;

    await page.getByLabel('Event Code').fill('TECH2027');
    await page.getByLabel('Event Name').fill('Tech Conference 2027');
    await page.getByLabel('Venue').fill('Ahmedabad Convention Centre');
    await page.getByLabel('Category').selectOption('CONFERENCE');
    await page.getByLabel('Date & Time').fill(localDateInput);
    await page.getByLabel('Ticket Price (₹)').fill('1000');
    await page.getByLabel('Total Seats').fill('100');
    await page.getByRole('button', { name: 'Create Event' }).click();

    await expect(page.getByText('Event created successfully.')).toBeVisible();
    await expect(page.getByRole('table').getByText('Tech Conference 2027')).toBeVisible();

    // Admin adds 20 seats
    await page.getByRole('button', { name: '+ Seats' }).first().click();
    await page.getByLabel('Seats to Add').fill('20');
    await page.getByRole('button', { name: 'Add Seats' }).click();
    await expect(page.getByText('Added 20 seats')).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, '02-admin-dashboard.png'),
      fullPage: true,
    });

    // Logout admin
    await page.getByRole('button', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/\/login/);

    // 3. Register a new normal user
    await page.getByRole('link', { name: 'Create one' }).click();
    await expect(page).toHaveURL(/\/register/);
    await page.getByLabel('Full Name').fill('Aryan Maheta');
    await page.getByLabel('Email Address').fill('aryan.e2e@example.com');
    await page.getByLabel('Password').fill('Secure@Password123');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL(/\/login/);

    // 4. Login as normal user
    await page.getByLabel('Email Address').fill('aryan.e2e@example.com');
    await page.getByLabel('Password').fill('Secure@Password123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/events/);
    await expect(page.getByText('Tech Conference 2027')).toBeVisible();
    await expect(page.getByText('120 / 120 seats')).toBeVisible();

    // 5. Search & filter events
    await page.getByLabel('Event Name').fill('Tech');
    await page.getByLabel('Category').selectOption('CONFERENCE');
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await expect(page.getByText('Tech Conference 2027')).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, '03-events-dashboard.png'),
      fullPage: true,
    });

    // 6. Book 3 tickets
    await page.getByRole('button', { name: 'Book Tickets' }).first().click();
    await expect(page.getByText('Confirm Ticket Booking')).toBeVisible();
    await page.getByLabel('Number of Tickets').fill('3');
    await expect(page.getByText('₹3,000')).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, '04-booking-modal.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Confirm Booking' }).click();
    await expect(page.getByText('Booking confirmed for 3 ticket(s)!')).toBeVisible();
    await expect(page.getByText('117 / 120 seats')).toBeVisible();

    // 7. View My Bookings and cancel
    await page.getByRole('link', { name: 'My Bookings', exact: true }).click();
    await expect(page).toHaveURL(/\/bookings/);
    await expect(page.getByText('Tech Conference 2027')).toBeVisible();
    await expect(page.getByText('CONFIRMED', { exact: true })).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotsDir, '05-my-bookings.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Cancel Booking' }).first().click();
    await expect(page.getByText('Booking cancelled and seats restored.')).toBeVisible();
    await expect(page.getByText('CANCELLED', { exact: true })).toBeVisible();

    // 8. Verify seats restored on Events Dashboard
    await page.getByRole('link', { name: 'Events' }).click();
    await expect(page.getByText('120 / 120 seats')).toBeVisible();
  });
});
