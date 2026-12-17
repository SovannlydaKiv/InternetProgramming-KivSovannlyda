import { test, expect } from '@playwright/test';
import { STATE } from '../test-env';

test('D5: an organiser creates an event and a student books it', async ({ browser }) => {
  const organiserContext = await browser.newContext({ storageState: STATE.organiser });
  const studentContext = await browser.newContext({ storageState: STATE.student });

  try {
    const organiser = await organiserContext.newPage();
    const student = await studentContext.newPage();

    const title = `Two-User Event ${Date.now()}`;
    const futureDate = `${new Date().getFullYear() + 1}-03-15T18:00`;

    // 1. Organiser creates an event with 2 seats using the form
    await organiser.goto('/events/new');
    await organiser.getByLabel('Title').fill(title);
    await organiser.getByLabel('Category').selectOption('workshop');
    await organiser.getByLabel('Starts at').fill(futureDate);
    await organiser.getByLabel('Location').fill('Room 101');
    await organiser.getByLabel('Capacity').fill('2');
    await organiser.getByLabel('Description').fill('Created in two-user E2E test.');
    await organiser.getByRole('button', { name: /create event/i }).click();

    await expect(organiser).toHaveURL(/\/events\/\d+/);
    const eventUrl = organiser.url();

    // 2. Student finds it on the home page and books both seats
    await student.goto('/');
    await student.getByRole('link', { name: title }).click();
    await student.getByLabel('Seats').fill('2');
    await student.getByRole('button', { name: /book/i }).click();
    await expect(student).toHaveURL('/my-bookings');

    // 3. Organiser reloads the event page and sees it is full
    await organiser.goto(eventUrl);
    await expect(organiser.getByText('This event is full.')).toBeVisible();
  } finally {
    await organiserContext.close();
    await studentContext.close();
  }
});