import { config, collection, singleton, fields } from '@keystatic/core';

// Lokal (npm run dev) speichert der Editor direkt in die Dateien.
// Online speichert er über Keystatic Cloud ins GitHub-Repository.
const storage = import.meta.env.PROD
  ? ({ kind: 'cloud' } as const)
  : ({ kind: 'local' } as const);

export default config({
  storage,
  cloud: { project: 'newtown-united/newtown-united' },
  locale: 'de-DE',
  ui: {
    brand: { name: 'Newtown United' },
    navigation: {
      Website: ['seiten', 'menue'],
      'BUNTE Liga': ['saisons', 'liga'],
      Einstellungen: ['verein'],
    },
  },
  collections: {
    seiten: collection({
      label: 'Seiten',
      slugField: 'titel',
      path: 'src/content/seiten/*',
      format: { contentField: 'inhalt' },
      columns: ['titel'],
      // Knopf „Preview“ oben rechts im Menü (⋯) einer Seite: öffnet die Seite auf der Website.
      previewUrl: '/vorschau/{slug}',
      schema: {
        titel: fields.slug({
          name: {
            label: 'Seitenname',
            description: 'So heißt die Seite im Menü und im Browser-Tab.',
            validation: { isRequired: true },
          },
          slug: {
            label: 'Adresse der Seite',
            description: 'Wird Teil der Webadresse. Nach dem Veröffentlichen besser nicht mehr ändern. Die Startseite heißt „start“.',
          },
        }),

        kopf: fields.object(
          {
            ueberschrift: fields.text({
              label: 'Hauptüberschrift (H1)',
              description: 'Die große Überschrift ganz oben. Leer lassen, dann steht dort der Seitenname.',
            }),
            kicker: fields.text({
              label: 'Kleine Zeile über der Überschrift',
              description: 'Zum Beispiel „Abteilung Sport“. Kann leer bleiben.',
            }),
            einleitung: fields.text({
              label: 'Einleitung',
              description: 'Ein, zwei Sätze direkt unter der Überschrift.',
              multiline: true,
            }),
            bild: fields.image({
              label: 'Bild rechts neben der Überschrift',
              directory: 'public/images/seiten',
              publicPath: '/images/seiten/',
            }),
            bildText: fields.text({
              label: 'Was ist auf dem Bild zu sehen?',
              description: 'Kurze Beschreibung für Menschen, die das Bild nicht sehen können.',
            }),
            buttons: fields.array(
              fields.object({
                text: fields.text({ label: 'Beschriftung', validation: { isRequired: true } }),
                link: fields.text({
                  label: 'Wohin führt der Button?',
                  description: 'Eine Webadresse, eine Seite wie /mitgliedschaft/ oder #formular für das Formular unten.',
                }),
                datei: fields.file({
                  label: 'Oder: Datei zum Herunterladen (z. B. PDF)',
                  directory: 'public/downloads',
                  publicPath: '/downloads/',
                }),
                hauptbutton: fields.checkbox({
                  label: 'Roter Button',
                  description: 'Aus: Der Button ist nur umrandet.',
                  defaultValue: true,
                }),
              }),
              { label: 'Buttons', itemLabel: (p) => p.fields.text.value || 'Button' },
            ),
            infos: fields.array(
              fields.object({
                bezeichnung: fields.text({ label: 'Bezeichnung', description: 'z. B. Wann, Wo, Eintritt' }),
                wert: fields.text({ label: 'Angabe' }),
              }),
              {
                label: 'Infokasten',
                description: 'Kurze Eckdaten wie Datum, Ort oder Eintritt.',
                itemLabel: (p) => `${p.fields.bezeichnung.value}: ${p.fields.wert.value}`,
              },
            ),
            titelLogo: fields.image({
              label: 'Logo statt Überschrift (nur Startseite)',
              description: 'Wenn gesetzt, steht das Logo als Hauptüberschrift oben und der Text darunter als zweite Überschrift.',
              directory: 'public/images',
              publicPath: '/images/',
            }),
          },
          {
            label: '1. Kopfbereich',
            description: 'Der obere Teil der Seite: Überschrift, Einleitung, Bild und Buttons.',
          },
        ),

        inhalt: fields.markdoc({
          label: '2. Hauptteil',
          description: 'Der eigentliche Text der Seite. Überschriften, fett, Listen, Links und Bilder über die Leiste oben.',
          options: {
            image: { directory: 'public/images/seiten', publicPath: '/images/seiten/' },
          },
        }),

        extras: fields.object(
          {
            kartenTitel: fields.text({
              label: 'Überschrift über den Kacheln',
              description: 'z. B. „Unsere Angebote“. Kann leer bleiben.',
            }),
            karten: fields.array(fields.relationship({ label: 'Seite', collection: 'seiten' }), {
              label: 'Kacheln mit Links zu anderen Seiten',
              itemLabel: (p) => p.value ?? 'Seite wählen',
            }),
            downloads: fields.array(
              fields.object({
                titel: fields.text({ label: 'Titel', validation: { isRequired: true } }),
                beschreibung: fields.text({ label: 'Kurzer Text', multiline: true }),
                datei: fields.file({
                  label: 'Datei (z. B. PDF)',
                  directory: 'public/downloads',
                  publicPath: '/downloads/',
                }),
              }),
              {
                label: 'Dateien zum Herunterladen',
                description: 'Zum Beispiel Mitgliedsantrag oder Regelwerk, als Kachel.',
                itemLabel: (p) => p.fields.titel.value || 'Download',
              },
            ),
            ligaSaison: fields.relationship({
              label: 'Welche Saison der BUNTEN Liga?',
              description: 'Für die Liga-Daten unten. Leer lassen, dann die aktuelle Saison.',
              collection: 'saisons',
            }),
            liga: fields.multiselect({
              label: 'Daten der BUNTEN Liga anzeigen',
              description: 'Die Daten pflegst du unter BUNTE Liga → Liga-Saisons. Nichts ankreuzen, dann erscheint nichts davon.',
              options: [
                { label: 'Saison in Zahlen', value: 'zahlen' },
                { label: 'Termine (Spieltage)', value: 'termine' },
                { label: 'Teams', value: 'teams' },
                { label: 'Ergebnisse', value: 'ergebnisse' },
                { label: 'Partner', value: 'partner' },
                { label: 'Regelwerk (PDF)', value: 'regelwerk' },
              ],
            }),
            formular: fields.conditional(
              fields.checkbox({ label: 'Formular anzeigen', defaultValue: false }),
              {
                true: fields.object({
                  art: fields.select({
                    label: 'Art des Formulars',
                    options: [
                      { label: 'Kontakt (Name, E-Mail, Nachricht)', value: 'kontakt' },
                      { label: 'Team-Anmeldung (mit Teamname, Telefon, Anzahl Spieler:innen)', value: 'team' },
                    ],
                    defaultValue: 'kontakt',
                  }),
                  ueberschrift: fields.text({ label: 'Überschrift', defaultValue: 'Schreib uns' }),
                  text: fields.text({ label: 'Text über dem Formular', multiline: true }),
                  betreff: fields.text({ label: 'Betreff der E-Mail an euch' }),
                  buttonText: fields.text({ label: 'Text auf dem Button', defaultValue: 'Nachricht senden' }),
                }),
                false: fields.empty(),
              },
            ),
          },
          {
            label: '3. Unter dem Hauptteil',
            description: 'Kacheln, Downloads, Liga-Daten und Formular. Alles freiwillig.',
          },
        ),

        kurzbeschreibung: fields.text({
          label: 'Kurzbeschreibung für Kacheln und Google',
          description: 'Ein Satz. Erscheint, wenn andere Seiten auf diese verlinken, und in Suchergebnissen.',
          multiline: true,
        }),
      },
    }),
    saisons: collection({
      label: 'Liga-Saisons',
      slugField: 'name',
      path: 'src/content/saisons/*',
      format: 'json',
      columns: ['name'],
      schema: {
        name: fields.slug({
          name: { label: 'Saison', description: 'z. B. 2027', validation: { isRequired: true } },
          slug: { label: 'Kurzname', description: 'Wird automatisch ausgefüllt.' },
        }),
        teams: fields.integer({ label: 'Aktive Teams' }),
        spieler: fields.integer({ label: 'Spieler:innen' }),
        spiele: fields.integer({ label: 'Gespielte Spiele' }),
        tore: fields.integer({ label: 'Tore' }),
        spieltage: fields.array(
          fields.object({
            datum: fields.date({ label: 'Datum', validation: { isRequired: true } }),
            uhrzeit: fields.text({ label: 'Uhrzeit', defaultValue: '17:30–21:00' }),
            ort: fields.text({ label: 'Ort' }),
          }),
          { label: 'Termine (Spieltage)', itemLabel: (p) => `${p.fields.datum.value ?? ''} · ${p.fields.ort.value}` },
        ),
        teamsListe: fields.array(
          fields.object({
            name: fields.text({ label: 'Teamname', validation: { isRequired: true } }),
            info: fields.text({ label: 'Kurze Info', description: 'z. B. Verein, Stadtteil oder Ansprechperson. Kann leer bleiben.' }),
          }),
          { label: 'Teams', itemLabel: (p) => p.fields.name.value || 'Team' },
        ),
        ergebnisse: fields.array(
          fields.object({
            spieltag: fields.text({ label: 'Spieltag', description: 'z. B. 1. Spieltag oder das Datum' }),
            heim: fields.text({ label: 'Team 1' }),
            gast: fields.text({ label: 'Team 2' }),
            ergebnis: fields.text({ label: 'Ergebnis', description: 'z. B. 3:1' }),
          }),
          {
            label: 'Ergebnisse',
            itemLabel: (p) => `${p.fields.spieltag.value} · ${p.fields.heim.value} – ${p.fields.gast.value} ${p.fields.ergebnis.value}`,
          },
        ),
        spielplanLink: fields.url({ label: 'Link zum kompletten Spielplan (z. B. free-tournament.com)' }),
      },
    }),
  },
  singletons: {
    menue: singleton({
      label: 'Menü',
      path: 'src/content/einstellungen/menue',
      format: 'json',
      schema: {
        punkte: fields.array(
          fields.object({
            name: fields.text({
              label: 'Name im Menü',
              description: 'So steht der Punkt im Menü, z. B. „Portfolio“. Leer lassen, dann wird der Seitenname verwendet.',
            }),
            seite: fields.relationship({
              label: 'Welche Seite öffnet sich beim Klick?',
              collection: 'seiten',
              validation: { isRequired: true },
            }),
            unterseiten: fields.array(
              fields.object({
                name: fields.text({
                  label: 'Name im Aufklappmenü',
                  description: 'Leer lassen, dann wird der Seitenname verwendet.',
                }),
                seite: fields.relationship({
                  label: 'Welche Seite öffnet sich beim Klick?',
                  collection: 'seiten',
                  validation: { isRequired: true },
                }),
                unterseiten: fields.array(
                  fields.object({
                    name: fields.text({
                      label: 'Name im Menü',
                      description: 'Leer lassen, dann wird der Seitenname verwendet.',
                    }),
                    seite: fields.relationship({
                      label: 'Welche Seite öffnet sich beim Klick?',
                      collection: 'seiten',
                      validation: { isRequired: true },
                    }),
                  }),
                  {
                    label: 'Unter-Unterpunkte (freiwillig)',
                    description: 'Für eine dritte Ebene, z. B. BUNTE Liga ▸ Saisons ▸ Teams. Meist leer lassen.',
                    itemLabel: (p) => p.fields.name.value || p.fields.seite.value || 'Neuer Unterpunkt',
                  },
                ),
              }),
              {
                label: 'Unterpunkte im Aufklappmenü',
                description: 'Die Seiten dieser Kategorie. Ihre Webadresse beginnt dann mit der Adresse des Menüpunkts.',
                itemLabel: (p) => {
                  const name = p.fields.name.value || p.fields.seite.value || 'Neuer Unterpunkt';
                  const unter = p.fields.unterseiten.elements.map((u) => u.fields.name.value || u.fields.seite.value).filter(Boolean);
                  return unter.length ? `${name} (${unter.join(', ')})` : name;
                },
              },
            ),
          }),
          {
            label: 'Menüpunkte',
            description: 'Anklicken zum Bearbeiten, an den sechs Punkten links ziehen, um die Reihenfolge zu ändern. „Hinzufügen“ legt einen neuen Menüpunkt an. Seiten, die hier fehlen, gibt es trotzdem, sie stehen nur nicht im Menü.',
            itemLabel: (p) => {
              const name = p.fields.name.value || p.fields.seite.value || 'Neuer Menüpunkt';
              const unter = p.fields.unterseiten.elements
                .map((u) => {
                  const n = u.fields.name.value || u.fields.seite.value;
                  return u.fields.unterseiten.elements.length ? `${n} ▸ …` : n;
                })
                .filter(Boolean);
              return unter.length ? `${name}  ▸  ${unter.join(' · ')}` : name;
            },
          },
        ),
        aktionen: fields.array(
          fields.object({
            name: fields.text({ label: 'Beschriftung', description: 'Leer lassen, dann wird der Seitenname verwendet.' }),
            seite: fields.relationship({
              label: 'Welche Seite öffnet sich beim Klick?',
              collection: 'seiten',
              validation: { isRequired: true },
            }),
            hervorheben: fields.checkbox({
              label: 'Als roter Button',
              description: 'Aus: normaler Link. Der rote Button steht auf dem Handy immer oben neben „Menü“.',
              defaultValue: false,
            }),
          }),
          {
            label: 'Buttons rechts im Menü',
            description: 'Zum Beispiel Kontakt und Mitgliedschaft. Stehen rechts neben den Menüpunkten.',
            itemLabel: (p) => `${p.fields.name.value || p.fields.seite.value || 'Button'}${p.fields.hervorheben.value ? ' (rot)' : ''}`,
          },
        ),
      },
    }),
    liga: singleton({
      label: 'BUNTE Liga (allgemein)',
      path: 'src/content/einstellungen/liga',
      format: 'json',
      schema: {
        aktuelleSaison: fields.relationship({
          label: 'Aktuelle Saison',
          description: 'Diese Saison zeigen Seiten, bei denen keine Saison ausgewählt ist (z. B. die Zahlen auf der Liga-Startseite).',
          collection: 'saisons',
        }),
        partner: fields.array(fields.text({ label: 'Name' }), {
          label: 'Partner',
          itemLabel: (p) => p.value,
        }),
        regelwerk: fields.file({
          label: 'Regelwerk (PDF)',
          directory: 'public/downloads',
          publicPath: '/downloads/',
        }),
      },
    }),
    verein: singleton({
      label: 'Verein',
      path: 'src/content/einstellungen/verein',
      format: 'json',
      schema: {
        name: fields.text({ label: 'Vereinsname', defaultValue: 'Newtown United e.V.' }),
        untertitel: fields.text({ label: 'Untertitel im Fußbereich', defaultValue: 'Sport- und Kulturverein aus Dresden' }),
        email: fields.text({ label: 'E-Mail' }),
        formularAdresse: fields.url({
          label: 'Formular-Adresse (Formspree)',
          description: 'Die Adresse von formspree.io, z. B. https://formspree.io/f/abcd1234. Dorthin schicken alle Formulare der Website. Nur ändern, wenn ihr ein neues Formspree-Formular anlegt.',
        }),
        instagram: fields.url({ label: 'Instagram' }),
        logo: fields.image({ label: 'Logo', directory: 'public/images', publicPath: '/images/' }),
      },
    }),
  },
});
