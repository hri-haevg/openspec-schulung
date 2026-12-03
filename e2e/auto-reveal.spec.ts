import { expect, test } from '@playwright/test';

/** R3 (erweitert, add-auto-reveal): nach vollständiger Abstimmung automatisch aufdecken. */
test('deckt nach dem Countdown automatisch auf, wenn alle abgestimmt haben', async ({
  browser,
}) => {
  const moderatorContext = await browser.newContext();
  const participantContext = await browser.newContext();
  const moderator = await moderatorContext.newPage();
  const participant = await participantContext.newPage();

  await moderator.goto('/');
  await moderator.getByLabel('Name der Session').fill('Auto');
  await moderator.getByLabel('Dein Anzeigename').fill('Mo');
  await moderator.getByRole('button', { name: 'Session anlegen' }).click();
  const inviteLink = await moderator.getByTestId('invite-link').textContent();
  await moderator.getByLabel('Titel').fill('Suche');
  await moderator.getByRole('button', { name: 'Story hinzufügen' }).click();
  await participant.goto(inviteLink!);
  await participant.getByLabel('Dein Anzeigename').fill('Anna');
  await participant.getByRole('button', { name: 'Beitreten' }).click();
  await moderator.getByRole('button', { name: 'Runde starten' }).click();

  await moderator.getByRole('button', { name: '3', exact: true }).click();
  await participant.getByRole('button', { name: '5', exact: true }).click();
  await expect(moderator.getByTestId('auto-reveal')).toBeVisible();
  await expect(participant.getByTestId('revealed-votes')).toContainText('Anna: 5', {
    timeout: 6000,
  });

  await moderatorContext.close();
  await participantContext.close();
});
