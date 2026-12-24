import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Cloud } from 'lucide-react';
import { contrastColor, getByLevel } from '@/lib/geoUtils';
import { ago } from '@/lib/format';
import { BONUS_GAMES, isUnlocked, PATH } from '@/lib/games';
import { useAuth } from '@/lib/AuthContext';
import { getProgress } from '@/lib/progress';
import { agoText, clockText, eonAt, eventAt, EVENTS, gapText, guessLabel, HOUR, markIntroSeen, MINUTE, QUESTIONS, rateGuess, secondsAt, verdict, yearsText } from '@/lib/introData';
import GoogleSignIn from '@/components/GoogleSignIn';
import { LOGIN_AVAILABLE } from '@/lib/plattform';
import LegalContent from '@/components/LegalContent';
import DayClock from '@/components/DayClock';
import StageCore from '@/components/StageCore';

// Einführung als kleiner Eignungstest: Die Erdgeschichte dauert einen Tag. Dreimal schätzt man
// eine Uhrzeit, danach ist der Zeiger frei drehbar und zeigt die wichtigsten Ereignisse.
// Schritte: Start → je Frage schätzen und auflösen → Erkunden → Ergebnis mit Empfehlung → Anmelden
// (entfällt, wenn man schon angemeldet ist oder es keine Anmeldung gibt).

const NIGHT = '#10141d';
const EXTINCTION = '#2b0f16';
const STEPS = ['start', ...QUESTIONS.map((q) => q.id), 'explore', 'result', 'signin'];
const EONS = getByLevel('eon');
const eonOf = (time) => EONS.find((e) => time >= secondsAt(e.start_ma) && time <= secondsAt(e.end_ma));
const eonColor = (time) => eonOf(time).color;

// Zeigerstellung; sweep() dreht den Zeiger weich zu einer Zeit
function useHand() {
  const reduced = useReducedMotion();
  const [time, setTime] = useState(0);
  const [sweeping, setSweeping] = useState(false);
  const run = useRef(null);
  const stop = () => { run.current?.stop(); run.current = null; setSweeping(false); };
  useEffect(() => () => run.current?.stop(), []);

  const sweep = (to) => {
    stop();
    if (reduced) { setTime(to); return; }
    setSweeping(true);
    const duration = 0.3 + 1.7 * Math.min(1, Math.abs(to - time) / (8 * HOUR));
    run.current = animate(time, to, { duration, ease: 'easeInOut', onUpdate: setTime, onComplete: () => setSweeping(false) });
  };
  return { time, sweeping, sweep, turn: (t) => { stop(); setTime(t); } };
}

export default function Intro() {
  const navigate = useNavigate();
  const from = useLocation().state?.from; // gesetzt, wenn die Einführung noch einmal geöffnet wurde
  const { isAuthenticated, syncing } = useAuth();
  const [target, setTarget] = useState('/'); // wohin es nach dem Anmelden geht
  const [step, setStep] = useState(0);
  const [guesses, setGuesses] = useState({}); // Frage-id → eingeloggte Zeit
  const [moved, setMoved] = useState(false);
  const [seen, setSeen] = useState(() => new Set());
  const { time, sweeping, sweep, turn } = useHand();

  const stepId = STEPS[step];
  const question = QUESTIONS.find((q) => q.id === stepId);
  const answered = question && question.id in guesses;
  const exploring = stepId === 'explore';
  const event = exploring && !sweeping ? eventAt(time) : null;
  const eventId = event?.id;
  useEffect(() => { if (eventId) setSeen((s) => (s.has(eventId) ? s : new Set(s).add(eventId))); }, [eventId]);

  const color = answered ? eonColor(question.at) : exploring ? (event?.extinction ? EXTINCTION : eonColor(time)) : NIGHT;
  const ink = contrastColor(color);

  const leave = (to) => { markIntroSeen(); navigate(to, { replace: true }); };
  const toSignIn = (to) => {
    if (isAuthenticated || !LOGIN_AVAILABLE) { leave(to); return; }
    setTarget(to);
    setStep(STEPS.indexOf('signin'));
  };
  const skip = () => (from ? leave(from) : toSignIn('/'));

  // Angemeldet und abgeglichen: weiter. Wer schon Fortschritt im Konto hat, landet auf der Startseite.
  const signedIn = stepId === 'signin' && isAuthenticated && !syncing;
  useEffect(() => {
    if (!signedIn) return;
    markIntroSeen();
    navigate(getProgress().points > 0 ? '/' : target, { replace: true });
  }, [signedIn, target, navigate]);

  const next = () => {
    setStep(step + 1);
    setMoved(false);
    if (STEPS[step + 1] === 'explore') sweep(0);
  };
  const logIn = () => { setGuesses({ ...guesses, [question.id]: time }); sweep(question.at); };

  const main = stepId === 'start' ? { label: 'Los geht’s', onClick: next }
    : question && !answered ? { label: 'Einloggen', onClick: logIn, disabled: !moved }
      : exploring ? { label: 'Zum Ergebnis', onClick: next }
        : { label: 'Weiter', onClick: next };

  const steps = (isAuthenticated || !LOGIN_AVAILABLE) && stepId !== 'signin' ? STEPS.slice(0, -1) : STEPS;
  const last = stepId === 'result' || stepId === 'signin';

  return (
    <div className="overflow-hidden transition-colors duration-500" style={{ height: '100dvh', backgroundColor: color, color: ink }}>
      <div className="pt-safe mx-auto flex h-full max-w-md flex-col">
        <div className="flex h-12 flex-shrink-0 items-center gap-3 pl-5 pr-2">
          <div className="flex flex-1 gap-1" role="progressbar" aria-label="Fortschritt der Einführung" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
            {steps.map((id, i) => <span key={id} className={`h-1 flex-1 rounded-full bg-current transition-opacity duration-300 ${i <= step ? 'opacity-90' : 'opacity-25'}`} />)}
          </div>
          <button type="button" onClick={skip} className={`h-11 px-3 text-sm font-medium ${last ? 'invisible' : ''}`}>Überspringen</button>
        </div>

        {stepId === 'signin' ? <SignIn onSkip={() => leave(target)} /> : stepId === 'result' ? <Result guesses={guesses} onNext={toSignIn} /> : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-6">
              <div className={`flex min-h-full flex-col items-center py-2 text-center ${stepId === 'start' ? 'justify-center' : '[@media(min-height:700px)]:justify-center'}`}>
                {stepId === 'start' ? <Start /> : (
                  <>
                    <h1 className="flex min-h-[3.75rem] items-end font-display text-2xl font-bold leading-tight [text-wrap:balance] [@media(max-height:620px)]:min-h-[3rem] [@media(max-height:620px)]:text-xl">
                      {exploring ? 'Und was geschah in der Zwischenzeit?' : answered ? question.answer : question.question}
                    </h1>
                    <LiveTime time={time} precision={!sweeping && (answered ? question.precision : time === event?.at ? event.precision : undefined)} />
                    {exploring && <p className="flex h-6 flex-shrink-0 items-center text-sm font-semibold opacity-80">{eonOf(time).name}</p>}
                    {/* Die Uhr füllt den Platz, den Überschrift und Text übrig lassen */}
                    <div className="relative mt-3 min-h-[9rem] w-full flex-1 [@media(max-height:620px)]:mt-1">
                    <DayClock time={time} highlight={exploring} className="absolute inset-0 m-auto h-full max-h-[26rem] w-full max-w-[26rem]"
                      onTurn={answered ? undefined : (t) => { setMoved(true); turn(t); }}
                      onRelease={() => { const hit = exploring && eventAt(time); if (hit) sweep(hit.at); }}
                      guess={answered ? guesses[question.id] : null}
                      markers={exploring
                        ? EVENTS.map((e) => ({ id: e.id, at: e.at, active: e.id === eventId, seen: seen.has(e.id) }))
                        : QUESTIONS.slice(0, step - 1).map((q) => ({ id: q.id, at: q.at }))} />
                    </div>
                    <div className={`mt-4 w-full [@media(max-height:620px)]:mt-3 ${exploring ? '[@media(min-height:621px)]:min-h-[11rem]' : ''}`} aria-live="polite">
                      {exploring ? <EventWindow event={event} seenCount={seen.size} />
                        : answered ? <Answer question={question} guess={guesses[question.id]} />
                          : <p className="mx-auto max-w-xs text-[15px] leading-relaxed opacity-80">
                            Dreh den Zeiger auf die Uhrzeit, die du vermutest. Um 0 Uhr entsteht die Erde, um 24 Uhr ist heute. Wie bei einer echten Uhr läuft der Stundenzeiger dabei zweimal herum.
                          </p>}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-shrink-0 gap-3 px-6 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)' }}>
              {exploring && <StepButtons time={time} onGo={sweep} />}
              <button type="button" onClick={main.onClick} disabled={main.disabled}
                className="h-14 flex-1 rounded-2xl text-base font-semibold transition-[background-color,color,opacity] duration-500 disabled:opacity-30" style={{ backgroundColor: ink, color }}>
                {main.label}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Start() {
  return (
    <>
      <DayClock time={0} className="mb-8 w-[max(9rem,min(62vw,100dvh-30rem,16rem))] flex-shrink-0 [@media(max-height:620px)]:hidden" />
      <h1 className="font-display text-[28px] font-bold leading-tight [text-wrap:balance]">Vor 4,6 Milliarden Jahren entstand die Erde</h1>
      <p className="mt-3 max-w-sm text-base leading-relaxed">
        Staub und Gesteinsbrocken kreisten um die junge Sonne, prallten zusammen und verschmolzen zu einem glühenden Planeten.
      </p>
      <p className="mt-4 max-w-sm text-base leading-relaxed">
        Stell dir vor, alles, was seitdem geschah, passt in einen einzigen Tag mit 24 Stunden. Wie gut schätzt du die Zeiten?
      </p>
    </>
  );
}

function LiveTime({ time, precision }) {
  return (
    <p className={`mt-1 flex h-12 flex-shrink-0 items-center [@media(max-height:620px)]:mt-0 font-display font-bold leading-none tabular-nums ${precision === 'ms' ? 'text-[40px]' : 'text-5xl'}`}>
      {clockText(time, precision || undefined)}
    </p>
  );
}

// Auflösung: wie weit daneben, wo wir uns in der Erdgeschichte befinden, was damals geschah
function Answer({ question, guess }) {
  const gap = Math.abs(guess - question.at);
  const exact = question.precision === 'ms';
  const spotOn = !exact && Math.round(gap / MINUTE) === 0;
  const label = guessLabel(question, guess);
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.5 }}>
      <p className="font-display text-2xl font-bold leading-tight">{label.title}</p>
      <p className="mx-auto mt-1 max-w-sm text-base font-medium leading-snug [text-wrap:balance]">
        {spotOn ? 'Auf die Minute genau!' : <>Du lagst {label.good ? 'nur ' : ''}{gapText(gap, exact)} daneben, bzw. {yearsText(gap)}.</>}
      </p>
      <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed [@media(max-height:700px)]:mt-2 [@media(max-height:700px)]:text-sm [@media(max-height:700px)]:leading-snug">
        <strong>Wir befinden uns im {eonAt(question.ma).name}, {agoText(question.ma)}.</strong> {question.fact}
      </p>
    </motion.div>
  );
}

// Das Fenster zum Ereignis, auf das der Zeiger zeigt; springt beim Treffen groß auf
function EventWindow({ event, seenCount }) {
  if (!event) {
    return (
      <p className="mx-auto max-w-xs pt-2 text-[15px] leading-relaxed opacity-80">
        {seenCount === EVENTS.length ? `Alle ${seenCount} Ereignisse gefunden!`
          : `${seenCount} von ${EVENTS.length} Ereignissen gefunden. Dreh den Zeiger auf einen der Punkte.`}
      </p>
    );
  }
  return (
    <motion.div key={event.id} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 22, stiffness: 320 }}
      className="origin-top rounded-3xl bg-[#12151f] p-4 text-left text-white shadow-xl">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-bold leading-tight">{event.title}</h2>
          <p className="mt-0.5 text-sm text-white/70">{ago(event.ma)}</p>
        </div>
        {event.image && (
          <img src={event.image} alt="" className="h-16 w-24 flex-shrink-0 rounded-xl bg-white object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        )}
      </div>
      <p className="mt-2 text-[15px] leading-snug">{event.text}</p>
      {event.image && <p className="mt-1.5 truncate text-[10px] text-white/50">Bild: {event.imageCredit}</p>}
    </motion.div>
  );
}

// Von Ereignis zu Ereignis springen, für Stellen, an denen die Punkte eng liegen
function StepButtons({ time, onGo }) {
  const earlier = EVENTS.findLast((e) => e.at < time - 1);
  const later = EVENTS.find((e) => e.at > time + 1);
  return [['Früheres Ereignis', earlier, ChevronLeft], ['Späteres Ereignis', later, ChevronRight]].map(([label, target, Icon]) => (
    <button key={label} type="button" aria-label={label} disabled={!target} onClick={() => onGo(target.at)}
      className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center disabled:opacity-30">
      <span className="absolute inset-0 rounded-2xl bg-current opacity-15" />
      <Icon className="h-6 w-6" />
    </button>
  ));
}

const SHORT_TITLE = { expert: 'Experte' };

function Result({ guesses, onNext }) {
  const { text, to, label } = verdict(QUESTIONS.reduce((s, q) => s + rateGuess(q, guesses[q.id]), 0));
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-6">
        <div className="flex min-h-full flex-col justify-center py-4">
          <h1 className="font-display text-[28px] font-bold leading-tight">Dein Zeitgefühl</h1>
          <p className="mt-2 text-base leading-relaxed">{text}</p>
          <p className="mt-3 text-base leading-relaxed">Lerne Schritt für Schritt die verschiedenen Erdzeitalter kennen und was darin geschah.</p>
          <h2 className="mt-8 font-display text-xl font-bold">Dein Weg</h2>
          <p className="mt-1 text-sm text-white/70">Jede geschaffte Stufe schaltet die nächste frei.</p>
          <GameRow games={PATH} className="mt-3" />
          <GameRow games={BONUS_GAMES} className="mt-5" />
        </div>
      </div>
      <Footer>
        <button type="button" onClick={() => onNext(to)} className="h-14 w-full rounded-2xl bg-white text-base font-semibold text-[#10141d]">{label}</button>
        <button type="button" onClick={() => onNext('/')} className="mt-1 h-11 w-full text-sm font-medium text-white/80">Zur Übersicht</button>
      </Footer>
    </>
  );
}

function GameRow({ games, className }) {
  return (
    <ol className={`dark grid gap-3 ${games.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} ${className}`}>
      {games.map((game) => (
        <li key={game.id} className="flex min-w-0 flex-col items-center gap-2">
          <StageCore stageId={game.id} locked={!isUnlocked(game.id)} className="h-20 w-full" />
          <span className={`max-w-full text-center text-xs font-medium leading-tight ${isUnlocked(game.id) ? '' : 'text-white/60'}`}>{SHORT_TITLE[game.id] || game.title}</span>
        </li>
      ))}
    </ol>
  );
}

function SignIn({ onSkip }) {
  const [legalPage, setLegalPage] = useState(null);
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-6">
        <div className="flex min-h-full flex-col items-center justify-center py-4 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10"><Cloud className="h-10 w-10" strokeWidth={1.5} /></span>
          <h1 className="mt-6 font-display text-[28px] font-bold leading-tight">Sichere deinen Fortschritt</h1>
          <p className="mt-3 max-w-sm text-base leading-relaxed">
            Mit einem Konto bleiben deine Punkte und Sterne erhalten, auf allen deinen Geräten. Ohne Konto werden sie nur auf diesem Gerät gespeichert.
          </p>
        </div>
      </div>
      <Footer>
        <GoogleSignIn className="h-14 rounded-2xl bg-white text-base font-semibold text-[#10141d]" errorClass="text-red-300" />
        <button type="button" onClick={onSkip} className="mt-1 h-11 w-full text-sm font-medium text-white/80">Ohne Anmeldung weiter</button>
        <button type="button" onClick={() => setLegalPage('datenschutz')} className="h-11 text-xs text-white/60 underline underline-offset-2">Datenschutzerklärung</button>
      </Footer>
      <LegalContent page={legalPage} onClose={() => setLegalPage(null)} />
    </>
  );
}

function Footer({ children }) {
  return (
    <div className="flex-shrink-0 px-6 pt-2 text-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}>{children}</div>
  );
}
