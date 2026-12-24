import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { IMAGE_CREDITS, MAP_CREDITS } from '@/lib/bildnachweise';

// =====================================================================
//  IMPRESSUMS-DATEN: Nur diese Werte müssen angepasst werden.
//  studio ist ein Projektname, Anbieter ist die Person (name).
// =====================================================================
export const IMPRINT = {
  studio: 'Apomorph Studios',
  name: 'Elias Ritter',
  street: 'Rosenstr. 10',
  city: '82049 Pullach im Isartal',
  country: 'Deutschland',
  email: 'elias@team-ritter.de',
  phone: '', // optional, z. B. '+49 …' – leer lassen, wenn nicht gewünscht
};

// Stand der Rechtstexte (bei Änderungen aktualisieren)
const STAND = 'Dezember 2026';

function ExternalLink({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2">{children}</a>;
}

function Section({ title, children }) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-foreground mb-1.5">{title}</h3>
      <div className="text-sm text-muted-foreground leading-relaxed space-y-2">{children}</div>
    </div>
  );
}

function Impressum() {
  return (
    <div>
      <p className="text-sm text-muted-foreground leading-relaxed mb-5">
        Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG).
      </p>

      <Section title="Diensteanbieter">
        <p>
          {IMPRINT.name}<br />
          {IMPRINT.studio}<br />
          {IMPRINT.street}<br />
          {IMPRINT.city}<br />
          {IMPRINT.country}
        </p>
      </Section>

      <Section title="Kontakt">
        <p>
          E-Mail: <a href={`mailto:${IMPRINT.email}`} className="text-primary underline underline-offset-2">{IMPRINT.email}</a>
          {IMPRINT.phone ? <><br />Telefon: {IMPRINT.phone}</> : null}
        </p>
      </Section>

      <Section title="Verantwortlich für den Inhalt">
        <p>{IMPRINT.name}, Anschrift wie oben.</p>
      </Section>

      <Section title="Art des Angebots">
        <p>
          Äramaster ist ein privates, nicht-kommerzielles Lernprojekt zur
          Erdgeschichte. {IMPRINT.studio} ist der Name, unter dem {IMPRINT.name}{' '}
          Lern-Apps veröffentlicht. Es dient ausschließlich Bildungs- und Hobbyzwecken.
        </p>
      </Section>

      <Section title="Haftung für Inhalte">
        <p>
          Die Inhalte dieser Seite wurden mit Sorgfalt und nach bestem Wissen
          erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der
          (insbesondere erdgeschichtlichen) Inhalte wird jedoch keine Gewähr
          übernommen.
        </p>
      </Section>

      <Section title="Haftung für Links">
        <p>
          Diese Seite kann Links zu externen Websites Dritter enthalten, auf
          deren Inhalte kein Einfluss besteht. Für diese fremden Inhalte ist
          stets der jeweilige Anbieter verantwortlich.
        </p>
      </Section>

      <Section title="Urheberrecht">
        <p>
          Die auf dieser Seite veröffentlichten eigenen Inhalte unterliegen dem
          deutschen Urheberrecht. Beiträge Dritter sind als solche gekennzeichnet.
        </p>
      </Section>

      <Section title="Bildnachweise">
        <p>
          Die Bilder stammen von Wikimedia Commons und stehen unter den genannten
          freien Lizenzen. Sie wurden verkleinert und sind in der App teils nur als
          Ausschnitt zu sehen. Die verkleinerten Bilder dürfen unter derselben Lizenz
          weiterverwendet werden wie das jeweilige Original.
        </p>
        <details>
          <summary className="cursor-pointer py-2 font-medium text-primary">Alle {IMAGE_CREDITS.length} Bilder anzeigen</summary>
          <ul className="space-y-2 break-words">
            {IMAGE_CREDITS.map((c) => (
              <li key={c.image}>
                <span className="font-medium text-foreground">{c.name}:</span>{' '}
                <ExternalLink href={c.source}>{c.title}</ExternalLink>, {c.author},{' '}
                {c.licenseUrl ? <ExternalLink href={c.licenseUrl}>{c.license}</ExternalLink> : c.license}
              </li>
            ))}
          </ul>
        </details>
        <p>
          Kontinentkarten: Scotese, Vérard, Burgener, Elling &amp; Kocsis, PALEOMAP,{' '}
          <ExternalLink href="https://creativecommons.org/licenses/by/4.0/deed.de">CC BY 4.0</ExternalLink>, verkleinert. Originale (Mio. Jahre):{' '}
          {MAP_CREDITS.map((m, i) => (
            <React.Fragment key={m.ma}>{i > 0 && ', '}<ExternalLink href={m.source}>{m.ma}</ExternalLink></React.Fragment>
          ))}
        </p>
        <p>Temperaturkurve: eigene schematische Darstellung, Näherungswerte nach Scotese et al. (2021).</p>
      </Section>

      <p className="text-xs text-muted-foreground/70 mt-8">Stand: {STAND}</p>
    </div>
  );
}

function Datenschutz() {
  return (
    <div>
      <p className="text-sm text-muted-foreground leading-relaxed mb-5">
        Der Schutz deiner Daten ist uns wichtig. Nachfolgend informieren wir dich
        darüber, welche Daten bei der Nutzung von Äramaster verarbeitet werden.
      </p>

      <Section title="1. Verantwortlicher">
        <p>
          Verantwortlich im Sinne der Datenschutz-Grundverordnung (DSGVO) ist der
          im Impressum genannte Diensteanbieter ({IMPRINT.name}, Kontakt:{' '}
          <a href={`mailto:${IMPRINT.email}`} className="text-primary underline underline-offset-2">{IMPRINT.email}</a>).
        </p>
      </Section>

      <Section title="2. Nutzung ohne Anmeldung">
        <p>
          Äramaster lässt sich vollständig ohne Benutzerkonto nutzen. In diesem
          Fall werden deine Spielstände und Einstellungen ausschließlich lokal in
          deinem Browser gespeichert (über die Technik „localStorage"). Diese Daten
          verlassen dein Gerät nicht und sind für uns nicht einsehbar. Es handelt
          sich um technisch notwendige Speicherung; eine Einwilligung ist dafür
          nicht erforderlich.
        </p>
      </Section>

      <Section title="3. Hosting (GitHub Pages)">
        <p>
          Die Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc.
          (88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). Beim Aufruf
          der Seite verarbeitet GitHub technisch notwendige Zugriffsdaten (z. B.
          IP-Adresse, Datum und Uhrzeit, aufgerufene Datei), um die Auslieferung der
          Website zu ermöglichen und ihre Sicherheit zu gewährleisten.
        </p>
        <p>
          Rechtsgrundlage ist das berechtigte Interesse an einem sicheren und
          effizienten Betrieb der Website (Art. 6 Abs. 1 lit. f DSGVO). Dabei können
          Daten in die USA übermittelt werden.
        </p>
      </Section>

      <Section title="4. Anmeldung mit Google (Firebase Authentication)">
        <p>
          Du kannst dich freiwillig mit deinem Google-Konto anmelden, um deinen
          Spielfortschritt zu sichern und geräteübergreifend zu nutzen. Erst mit der
          Anmeldung werden folgende Daten verarbeitet: dein Name, deine
          E-Mail-Adresse, deine Profilbild-URL sowie eine von Firebase vergebene
          Nutzerkennung (UID).
        </p>
        <p>
          Die Anmeldung erfolgt über Firebase Authentication, einen Dienst der
          Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland).
          Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du
          durch die Anmeldung erteilst und jederzeit durch Abmelden widerrufen kannst.
          Dabei können Daten an Google LLC in den USA übermittelt werden.
        </p>
        <p>
          Damit das Anmeldefenster ohne Verzögerung öffnet, lädt die Website vor
          allem auf Mobilgeräten schon beim Öffnen technische Dateien von Google
          (apis.google.com und firebaseapp.com). Dabei erhält Google deine
          IP-Adresse, auch wenn du dich nicht anmeldest. Rechtsgrundlage ist das
          berechtigte Interesse an einer funktionierenden Anmeldung (Art. 6 Abs. 1
          lit. f DSGVO).
        </p>
      </Section>

      <Section title="5. Cloud-Speicherung des Fortschritts (Firestore)">
        <p>
          Bist du angemeldet, wird dein Spielfortschritt (z. B. Ergebnisse und
          Erfolge) in der Datenbank Cloud Firestore gespeichert und mit deiner
          Nutzerkennung verknüpft. So steht dein Fortschritt auf allen deinen
          Geräten zur Verfügung. Anbieter ist ebenfalls Google (siehe oben).
          Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).
        </p>
      </Section>

      <Section title="6. Bilder, Karten und Schriften">
        <p>
          Bilder, Kontinentkarten und Schriften werden zusammen mit der Website
          ausgeliefert (siehe Punkt 3). Sie werden nicht von Wikimedia oder Google
          geladen. Die Links in den Bildnachweisen führen zu Wikimedia Commons und
          Creative Commons. Erst wenn du sie anklickst, erhalten diese Anbieter deine
          IP-Adresse.
        </p>
      </Section>

      <Section title="7. Keine Analyse, keine Werbung">
        <p>
          Äramaster nutzt keine Analyse- oder Tracking-Dienste, keine Werbung und
          keine Cookies zu Werbe- oder Statistikzwecken. Es findet kein Profiling statt.
        </p>
      </Section>

      <Section title="8. Speicherdauer und Löschung">
        <p>
          Lokale Daten bleiben gespeichert, bis du sie löschst (z. B. über
          „Alle Daten zurücksetzen" in den Einstellungen oder durch Leeren des
          Browserspeichers). Mit dieser Funktion werden – sofern du angemeldet bist –
          auch die in der Cloud gespeicherten Fortschrittsdaten zurückgesetzt.
        </p>
        <p>
          Möchtest du dein Konto und die damit verbundenen Daten vollständig löschen,
          genügt eine kurze Nachricht an die oben genannte E-Mail-Adresse.
        </p>
      </Section>

      <Section title="9. Deine Rechte">
        <p>
          Dir stehen gegenüber uns die folgenden Rechte hinsichtlich deiner
          personenbezogenen Daten zu: Auskunft (Art. 15), Berichtigung (Art. 16),
          Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18),
          Datenübertragbarkeit (Art. 20) sowie Widerspruch gegen die Verarbeitung
          (Art. 21 DSGVO). Eine erteilte Einwilligung kannst du jederzeit mit Wirkung
          für die Zukunft widerrufen.
        </p>
        <p>
          Zudem hast du das Recht, dich bei einer Datenschutz-Aufsichtsbehörde über
          die Verarbeitung deiner personenbezogenen Daten zu beschweren.
        </p>
      </Section>

      <p className="text-xs text-muted-foreground/70 mt-8">Stand: {STAND}</p>
    </div>
  );
}

const TITLES = { impressum: 'Impressum', datenschutz: 'Datenschutzerklärung' };

export default function LegalContent({ page, onClose }) {
  // Scrollen des Hintergrunds verhindern, solange das Overlay offen ist
  useEffect(() => {
    if (page) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [page]);

  return (
    <AnimatePresence>
      {page && (
        <motion.div
          key="legal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-background flex flex-col"
          style={{ height: '100dvh' }}
        >
          {/* Kopfzeile: nicht "sticky", Safari verschiebt sie sonst nach unten */}
          <div className="pt-safe shrink-0 border-b border-border">
            <div className="mx-auto flex h-14 max-w-md items-center gap-2 px-2">
              <button type="button" onClick={onClose} aria-label="Zurück" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-base font-semibold text-foreground">{TITLES[page]}</h1>
            </div>
          </div>

          {/* Inhalt */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto px-5 py-6 pb-24">
              {page === 'impressum' ? <Impressum /> : <Datenschutz />}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
