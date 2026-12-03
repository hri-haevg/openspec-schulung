import { expect, test } from '@playwright/test';

/** Kernablauf aus dem PRD: anlegen, beitreten, schätzen, aufdecken. */
test('zwei Personen schätzen eine Story verdeckt und decken gemeinsam auf', async ({ browser }) => {
  const moderatorContext = await browser.newContext();
  const participantContext = await browser.newContext();
  const moderator = await moderatorContext.newPage();
  const participant = await participantContext.newPage();

  // US-1: Session anlegen
  await moderator.goto('/');
  await moderator.getByLabel('Name der Session').fill('Sprint 42 Refinement');
  await moderator.getByLabel('Dein Anzeigename').fill('Mo');
  await moderator.getByRole('button', { name: 'Session anlegen' }).click();
  const inviteLink = await moderator.getByTestId('invite-link').textContent();
  expect(inviteLink).toMatch(/\/s\/[A-Za-z0-9_-]{22}$/);

  // US-3: Story anlegen
  await moderator.getByLabel('Titel').fill('Login per Magic Link');
  await moderator.getByRole('button', { name: 'Story hinzufügen' }).click();
  await expect(moderator.getByTestId('story')).toContainText('offen');

  // US-2: per Link beitreten
  await participant.goto(inviteLink!);
  await participant.getByLabel('Dein Anzeigename').fill('Anna');
  await participant.getByRole('button', { name: 'Beitreten' }).click();
  await expect(moderator.getByTestId('participant')).toHaveCount(2);

  // US-4: Runde starten
  await moderator.getByRole('button', { name: 'Runde starten' }).click();
  await expect(
    participant.getByRole('heading', { name: 'Schätzung: Login per Magic Link' }),
  ).toBeVisible();

  // US-5: verdeckt schätzen
  await participant.getByRole('button', { name: '8', exact: true }).click();
  await expect(moderator.getByTestId('vote-count')).toContainText('1 von 2');
  await expect(moderator.getByText('Anna', { exact: false }).first()).toContainText(
    'hat abgestimmt',
  );
  await moderator.getByRole('button', { name: '5', exact: true }).click();
  await expect(moderator.getByText('Alle Online-Teilnehmenden haben abgestimmt.')).toBeVisible();

  // US-6: aufdecken
  await moderator.getByRole('button', { name: 'Aufdecken' }).click();
  for (const page of [moderator, participant]) {
    await expect(page.getByTestId('revealed-votes')).toContainText('Mo: 5');
    await expect(page.getByTestId('revealed-votes')).toContainText('Anna: 8');
  }

  await moderatorContext.close();
  await participantContext.close();
});
