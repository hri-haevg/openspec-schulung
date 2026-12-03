import { expect, test } from '@playwright/test';

/** Kernablauf aus dem PRD: anlegen, beitreten, schätzen, aufdecken, auswerten, Endwert festlegen. */
test('zwei Personen schätzen eine Story und legen einen Endwert fest', async ({ browser }) => {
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

  // US-7: Auswertung – 5 und 8 sind benachbart (R6), Median ist die höhere Mitte (R4)
  for (const page of [moderator, participant]) {
    const evaluation = page.getByTestId('evaluation');
    await expect(evaluation).toContainText('Knapper Konsens');
    await expect(evaluation).toContainText('5 bis 8');
  }

  // US-8: Endwert ist mit dem Vorschlag vorbelegt (R5)
  await expect(moderator.getByLabel('Endwert')).toHaveValue('8');
  await moderator.getByRole('button', { name: 'Endwert festlegen' }).click();
  for (const page of [moderator, participant]) {
    await expect(page.getByTestId('story')).toContainText('geschätzt');
    await expect(page.getByTestId('story')).toContainText('8');
  }

  await moderatorContext.close();
  await participantContext.close();
});

/** R7 Ausreißer, R9 Neu schätzen, R5 kein Vorschlag ohne auswertbare Karte. */
test('Ausreißer werden genannt, neu geschätzt und ein Endwert ohne Vorschlag gewählt', async ({
  browser,
}) => {
  const moderatorContext = await browser.newContext();
  const participantContext = await browser.newContext();
  const moderator = await moderatorContext.newPage();
  const participant = await participantContext.newPage();

  await moderator.goto('/');
  await moderator.getByLabel('Name der Session').fill('Ausreißer');
  await moderator.getByLabel('Dein Anzeigename').fill('Mo');
  await moderator.getByRole('button', { name: 'Session anlegen' }).click();
  const inviteLink = await moderator.getByTestId('invite-link').textContent();
  await moderator.getByLabel('Titel').fill('Export');
  await moderator.getByRole('button', { name: 'Story hinzufügen' }).click();
  await participant.goto(inviteLink!);
  await participant.getByLabel('Dein Anzeigename').fill('Anna');
  await participant.getByRole('button', { name: 'Beitreten' }).click();
  await moderator.getByRole('button', { name: 'Runde starten' }).click();

  // R7: 2 und 13 ohne Konsens → beide werden mit Namen hervorgehoben
  await moderator.getByRole('button', { name: '2', exact: true }).click();
  await participant.getByRole('button', { name: '13', exact: true }).click();
  await moderator.getByRole('button', { name: 'Aufdecken' }).click();
  const votes = participant.getByTestId('revealed-votes');
  await expect(votes.getByText('Mo: 2')).toContainText('niedrigster Wert');
  await expect(votes.getByText('Anna: 13')).toContainText('höchster Wert');
  await expect(participant.getByTestId('evaluation')).toContainText('Kein Konsens');

  // Auswahl ändern, dann neu schätzen (R9): Karten sind weg
  await moderator.getByLabel('Endwert').selectOption('3');
  await moderator.getByRole('button', { name: 'Neu schätzen' }).click();
  await expect(participant.getByTestId('vote-count')).toContainText('0 von 2');

  // R5: nur ? und Kaffee → kein Vorschlag, keine Vorbelegung
  await moderator.getByRole('button', { name: '?', exact: true }).click();
  await participant.getByRole('button', { name: '☕ Kaffee' }).click();
  await moderator.getByRole('button', { name: 'Aufdecken' }).click();
  await expect(moderator.getByTestId('evaluation')).toContainText('Keine auswertbaren Karten');
  await expect(moderator.getByLabel('Endwert')).toHaveValue('');
  await expect(moderator.getByRole('button', { name: 'Endwert festlegen' })).toBeDisabled();

  await moderator.getByLabel('Endwert').selectOption('5');
  await moderator.getByRole('button', { name: 'Endwert festlegen' }).click();
  await expect(participant.getByTestId('story')).toContainText('geschätzt');
  await expect(participant.getByTestId('story')).toContainText('5');

  await moderatorContext.close();
  await participantContext.close();
});
