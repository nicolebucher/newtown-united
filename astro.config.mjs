import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://newtownunited.de',
  trailingSlash: 'ignore',
  // Alle Seiten werden statisch gebaut, nur der Editor unter /keystatic läuft auf dem Server.
  adapter: vercel(),
  devToolbar: { enabled: false },
  // Alte Adressen weiterleiten, damit bestehende Links funktionieren.
  redirects: {
    '/blind-kick': '/st-pieschen/',
    // Seit Dezember 2026 eigener Menüpunkt statt Unterseite von Abteilung Sport.
    '/abteilung-sport/bunte-liga-dresden': '/bunte-liga-dresden/',
    // Seit Dezember 2026 eine Seite pro Saison.
    '/bunte-liga-dresden/saisons': '/bunte-liga-dresden/saison-2026/',
    '/bunte-liga-dresden/saisons/teams': '/bunte-liga-dresden/saison-2026/teams-2026/',
    '/bunte-liga-dresden/saisons/ergebnisse': '/bunte-liga-dresden/saison-2026/ergebnisse-2026/',
    '/bunte-liga-dresden/saisons/termine': '/bunte-liga-dresden/saison-2026/termine-2026/',
    // Seit Dezember 2026 zusammengelegt zur Seite Mitgliedschaft.
    '/mitglied-werden': '/mitgliedschaft/',
    '/foerdern': '/mitgliedschaft/#foerdern',
  },
  integrations: [react(), markdoc(), keystatic()],
});
