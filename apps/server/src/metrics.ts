import type { GatewayStats } from './gateway.ts';

/** Prometheus-Textformat ohne zusätzliche Abhängigkeit (Spec operations). */
export function renderMetrics(stats: GatewayStats & { sessions: number }): string {
  const lines = [
    '# HELP velocity_sessions_active Aktive Sessions im Speicher.',
    '# TYPE velocity_sessions_active gauge',
    `velocity_sessions_active ${stats.sessions}`,
    '# HELP velocity_connections_open Offene WebSocket-Verbindungen.',
    '# TYPE velocity_connections_open gauge',
    `velocity_connections_open ${stats.connections}`,
    '# HELP velocity_participants_online Verbundene Teilnehmende über alle Sessions.',
    '# TYPE velocity_participants_online gauge',
    `velocity_participants_online ${stats.participantsOnline}`,
    '# HELP velocity_commands_total Verarbeitete Befehle je Typ und Ergebnis.',
    '# TYPE velocity_commands_total counter',
    ...stats.commands
      .sort((a, b) => a.type.localeCompare(b.type) || a.result.localeCompare(b.result))
      .map((c) => `velocity_commands_total{type="${c.type}",result="${c.result}"} ${c.count}`),
  ];
  return `${lines.join('\n')}\n`;
}
