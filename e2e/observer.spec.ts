import { expect, test } from '@playwright/test';

/** add-observer-role: Beobachter schätzen nicht und zählen nicht für R3. */
test('Beobachter sieht keine Karten und zählt nicht für „alle haben abgestimmt“', async ({
  browser,
}) => {
  const moderatorContext = await browser.newContext();
  const observerContext = await browser.newContext();
  const moderator = await moderatorContext.newPage();
  const observer = await observerContext.newPage();

  await moderator.goto('/');
  await moderator.getByLabel('Name der Session').fill('Mit Publikum');
  await moderator.getByLabel('Dein Anzeigename').fill('Mo');
  await moderator.getByRole('button', { name: 'Session anlegen' }).click();
  const inviteLink = await moderator.getByTestId('invite-link').textContent();
  await moderator.getByLabel('Titel').fill('Suche');
  await moderator.getByRole('button', { name: 'Story hinzufügen' }).click();

  await observer.goto(inviteLink!);
  await observer.getByLabel('Dein Anzeigename').fill('Olga');
  await observer.getByLabel('Nur zuschauen').check();
  await observer.getByRole('button', { name: 'Beitreten' }).click();
  await expect(moderator.getByTestId('participant').filter({ hasText: 'Olga' })).toContainText(
    'Beobachter',
  );

  await moderator.getByRole('button', { name: 'Runde starten' }).click();
  await expect(observer.getByText('Du schaust als Beobachter zu.')).toBeVisible();
  await moderator.getByRole('button', { name: '5', exact: true }).click();
  await expect(moderator.getByText('1 Beobachter ausgenommen')).toBeVisible();

  await moderatorContext.close();
  await observerContext.close();
});
