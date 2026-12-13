import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";

import { memoryCaptions, quizQuestions, reasons } from "./birthday-copy";

const journeySteps = [
  { path: "/", number: "01", label: "The secret", short: "Secret" },
  { path: "/special", number: "02", label: "A special day", short: "Day" },
  { path: "/quiz", number: "03", label: "Little quiz", short: "Quiz" },
  { path: "/reasons", number: "04", label: "Why you", short: "Reasons" },
  { path: "/letter", number: "05", label: "A little letter", short: "Letter" },
  { path: "/garden", number: "06", label: "Memory garden", short: "Garden" },
  { path: "/cake", number: "07", label: "Make a wish", short: "Cake" },
  { path: "/final", number: "08", label: "One last thing", short: "Finale" },
] as const;

type BirthdayPageKey =
  | "welcome"
  | "special"
  | "quiz"
  | "reasons"
  | "letter"
  | "garden"
  | "cake"
  | "final";

type PhotoSlot = { src: string; name: string } | null;
type GalleryContextValue = {
  photos: PhotoSlot[];
  updatePhoto: (index: number, photo: PhotoSlot) => void;
};

const GalleryContext = createContext<GalleryContextValue | null>(null);

const floatingDecorations = ["♡", "✦", "✿", "♡", "✧", "🌸", "♡", "✧"];

export function birthdayHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export function BirthdayShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const activeStep = Math.max(0, journeySteps.findIndex((step) => step.path === pathname));
  const [musicOn, setMusicOn] = useState(false);
  const [photos, setPhotos] = useState<PhotoSlot[]>([null, null, null, null]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<number | null>(null);
  const photoUrlsRef = useRef<Array<string | null>>([null, null, null, null]);

  const updatePhoto = useCallback((index: number, photo: PhotoSlot) => {
    const previousUrl = photoUrlsRef.current[index];
    if (previousUrl && previousUrl !== photo?.src) URL.revokeObjectURL(previousUrl);
    photoUrlsRef.current[index] = photo?.src ?? null;
    setPhotos((current) => current.map((item, itemIndex) => (itemIndex === index ? photo : item)));
  }, []);

  const stopMusic = useCallback(() => {
    if (musicIntervalRef.current !== null) window.clearInterval(musicIntervalRef.current);
    musicIntervalRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context) void context.close();
    setMusicOn(false);
  }, []);

  const startMusic = useCallback(async () => {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    try {
      const context = new AudioContextConstructor();
      audioContextRef.current = context;
      await context.resume();
      setMusicOn(true);

      const notes = [392, 523.25, 659.25, 523.25, 440, 523.25, 587.33, 493.88];
      let noteIndex = 0;
      const playNote = () => {
        const frequency = notes[noteIndex % notes.length] ?? 523.25;
        noteIndex += 1;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const now = context.currentTime;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now);
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.exponentialRampToValueAtTime(0.045, now + 0.18);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
        oscillator.connect(envelope);
        envelope.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + 1.7);
      };

      playNote();
      musicIntervalRef.current = window.setInterval(playNote, 1080);
    } catch {
      stopMusic();
    }
  }, [stopMusic]);

  useEffect(
    () => () => {
      if (musicIntervalRef.current !== null) window.clearInterval(musicIntervalRef.current);
      const context = audioContextRef.current;
      if (context) void context.close();
      photoUrlsRef.current.forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    },
    [],
  );

  return (
    <GalleryContext.Provider value={{ photos, updatePhoto }}>
      <div className="birthday-app">
        <div className="ambient-wash" aria-hidden="true" />
        <div className="ambient-doodles" aria-hidden="true">
          {floatingDecorations.map((decoration, index) => (
            <span className={`ambient-doodle doodle-${index + 1}`} key={`${decoration}-${index}`}>
              {decoration}
            </span>
          ))}
        </div>

        <header className="site-header">
          <Link to="/" className="brand-lockup" aria-label="A Little World Called Amna, home">
            <span className="brand-seal" aria-hidden="true">
              a<span>♡</span>
            </span>
            <span className="brand-copy">
              <strong>A Little World Called Amna</strong>
              <small>made with love by Sannan</small>
            </span>
          </Link>
          <button
            className={`music-toggle ${musicOn ? "is-playing" : ""}`}
            type="button"
            onClick={() => (musicOn ? stopMusic() : void startMusic())}
            aria-pressed={musicOn}
            aria-label={musicOn ? "Turn background music off" : "Turn background music on"}
          >
            <span className="music-note" aria-hidden="true">
              {musicOn ? "♫" : "♪"}
            </span>
            <span>{musicOn ? "Music on" : "Music off"}</span>
            <span className="music-indicator" aria-hidden="true" />
          </button>
        </header>

        <main className="site-main">
          <section className="journey-panel" aria-label="Birthday surprise progress">
            <div className="journey-topline">
              <span className="journey-caption">A little journey, just for you</span>
              <span className="journey-count">
                <strong>{String(activeStep + 1).padStart(2, "0")}</strong> / 08
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Birthday surprise progress"
              aria-valuemin={1}
              aria-valuemax={8}
              aria-valuenow={activeStep + 1}
            >
              <span style={{ width: `${((activeStep + 1) / journeySteps.length) * 100}%` }} />
            </div>
            <nav className="journey-nav" aria-label="Birthday surprise pages">
              {journeySteps.map((step, index) => (
                <Link
                  key={step.path}
                  to={step.path}
                  className={`journey-link ${index === activeStep ? "is-current" : ""} ${
                    index < activeStep ? "is-past" : ""
                  }`}
                  aria-current={index === activeStep ? "page" : undefined}
                  aria-label={`Page ${step.number}: ${step.label}`}
                  title={step.label}
                >
                  <span className="journey-dot">{index < activeStep ? "♥" : step.number}</span>
                  <span className="journey-link-label">{step.short}</span>
                </Link>
              ))}
            </nav>
          </section>

          <div className="route-transition" key={pathname}>
            {children}
          </div>

          <nav className="page-navigation" aria-label="Previous and next birthday pages">
            {activeStep > 0 ? (
              <Link to={journeySteps[activeStep - 1]?.path ?? "/"} className="page-nav-button nav-previous">
                <span aria-hidden="true">←</span>
                <span>
                  <small>Go back</small>
                  <strong>{journeySteps[activeStep - 1]?.short ?? "Secret"}</strong>
                </span>
              </Link>
            ) : (
              <span className="page-nav-note">A little world, made only for you <span>♡</span></span>
            )}
            {activeStep < journeySteps.length - 1 ? (
              <Link to={journeySteps[activeStep + 1]?.path ?? "/final"} className="page-nav-button nav-next">
                <span>
                  <small>Keep going</small>
                  <strong>{journeySteps[activeStep + 1]?.short ?? "Finale"}</strong>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link to="/" className="page-nav-button nav-next">
                <span>
                  <small>One more time?</small>
                  <strong>Start again</strong>
                </span>
                <span aria-hidden="true">↻</span>
              </Link>
            )}
          </nav>

          <footer className="site-footer">
            <span className="footer-flower" aria-hidden="true">✿</span>
            <span>Made with a whole lot of love, for Amna</span>
            <span className="footer-heart" aria-hidden="true">♥</span>
          </footer>
        </main>
      </div>
    </GalleryContext.Provider>
  );
}

type PageProps = { page: BirthdayPageKey };

export function BirthdayPage({ page }: PageProps) {
  return (
    <div className={`scene-stage scene-${page}`}>
      {page === "welcome" && <WelcomePage />}
      {page === "special" && <SpecialPage />}
      {page === "quiz" && <QuizPage />}
      {page === "reasons" && <ReasonsPage />}
      {page === "letter" && <LetterPage />}
      {page === "garden" && <GardenPage />}
      {page === "cake" && <CakePage />}
      {page === "final" && <FinalPage />}
    </div>
  );
}

function PageFrame({
  number,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  number: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="page-frame">
      <div className="scene-eyebrow">
        <span className="eyebrow-flower" aria-hidden="true">✿</span>
        <span>{eyebrow}</span>
        <span className="eyebrow-number">{number} / 08</span>
      </div>
      <h1 className="scene-title">{title}</h1>
      {subtitle && <p className="scene-subtitle">{subtitle}</p>}
      {children}
    </article>
  );
}

function ConfettiBurst({ id, active = true }: { id: number; active?: boolean }) {
  if (!active) return null;
  return (
    <div className="confetti-burst" aria-hidden="true" key={id}>
      {Array.from({ length: 42 }, (_, index) => (
        <span
          className={`confetti-piece confetti-piece-${index % 5}`}
          key={`${id}-${index}`}
          style={
            {
              left: `${(index * 31 + 7) % 100}%`,
              animationDelay: `${(index % 9) * 0.045}s`,
              "--drift": `${((index * 23) % 150) - 75}px`,
            } as CSSProperties
          }
        >
          {index % 4 === 0 ? "♥" : index % 4 === 1 ? "✦" : ""}
        </span>
      ))}
    </div>
  );
}

function WelcomePage() {
  const navigate = useNavigate();
  const [opened, setOpened] = useState(false);
  const [burstId, setBurstId] = useState(0);

  const openSurprise = () => {
    if (opened) return;
    setOpened(true);
    setBurstId((current) => current + 1);
    window.setTimeout(() => void navigate({ to: "/special" }), 1100);
  };

  return (
    <>
      {opened && <ConfettiBurst id={burstId} />}
      <article className="welcome-layout">
        <div className="welcome-copy">
          <div className="welcome-overline"><span /> A little secret for my favourite person</div>
          <h1 className="welcome-title">
            Amna — Meri Jaan,
            <span>Mera Sukoon,</span>
            <em>Meri Duniya</em>
          </h1>
          <p className="welcome-byline">A tiny world, with your name written all over it.</p>
          <div className="welcome-signature"><span>for my best friend,</span> <strong>always.</strong></div>
          <div className="welcome-doodle" aria-hidden="true">
            <span className="doodle-sun">☼</span><span className="doodle-butterfly">୨୧</span>
            <span className="doodle-tiny-heart">♡</span>
          </div>
        </div>

        <div className="welcome-card glass-card">
          <span className="card-floating-heart heart-left" aria-hidden="true">♡</span>
          <span className="card-floating-heart heart-right" aria-hidden="true">✦</span>
          <div className="welcome-card-mark" aria-hidden="true">A<span>♥</span></div>
          <p className="welcome-card-intro">A little something, just for you</p>
          <p className="welcome-quote">
            Ek choti si duniya banayi hai...<br />
            Sirf meri sab se pyari <span>Amna</span> ke liye <span aria-hidden="true">❤️</span>
          </p>
          <div className="welcome-divider"><span>✦</span></div>
          <p className="welcome-question">Are you ready for your surprise, Jaan?</p>
          <button className="button-primary welcome-button" type="button" onClick={openSurprise} disabled={opened}>
            <span>{opened ? "Your surprise is opening..." : "Open Your Surprise 🎁"}</span>
            <span className="button-arrow" aria-hidden="true">→</span>
          </button>
          <div className="welcome-card-footnote"><span>made with love</span><span>♡</span><span>by Sannan</span></div>
        </div>
      </article>
      <div className="welcome-bottom-note"><span>15 December</span><span className="note-separator">✦</span><span>Your day, your little universe</span></div>
    </>
  );
}

function SpecialPage() {
  return (
    <PageFrame
      number="02"
      eyebrow="The day the stars got brighter"
      title={<>Someone is very <em>special</em> today...</>}
      subtitle="Aur woh special person tum ho, meri pyari Amna."
    >
      <div className="special-layout">
        <div className="special-message glass-card">
          <div className="floating-balloons" aria-hidden="true">
            <span className="balloon balloon-pink">♡</span>
            <span className="balloon balloon-lilac">✦</span>
            <span className="balloon balloon-peach">✿</span>
          </div>
          <div className="date-medallion" aria-label="15 December">
            <span className="date-month">DEC</span>
            <strong>15</strong>
            <span className="date-year">YOUR DAY</span>
          </div>
          <div className="special-copy">
            <p className="special-english">15 December sirf ek date nahi hai...</p>
            <p className="special-urdu">Ye woh din hai jab duniya mein <strong>meri pyari Amna</strong> aayi thi.</p>
            <div className="birthday-ribbon"><span>✦</span> happiest day, meri jaan <span>✦</span></div>
          </div>
        </div>
        <div className="birthday-badge">
          <span className="badge-orbit orbit-one">✦</span>
          <span className="badge-orbit orbit-two">♡</span>
          <span className="badge-orbit orbit-three">✿</span>
          <div className="badge-center"><span>the world</span><strong>is sweeter</strong><em>with you in it</em></div>
        </div>
      </div>
      <Link to="/quiz" className="button-primary page-cta">
        <span>Acha, ab aagay dekho ❤️</span><span className="button-arrow" aria-hidden="true">→</span>
      </Link>
    </PageFrame>
  );
}

function QuizPage() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerIndex, setAnswerIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = quizQuestions[questionIndex];

  const chooseAnswer = (index: number) => {
    if (!question || answerIndex !== null) return;
    setAnswerIndex(index);
    if (question.options[index]?.correct) setScore((current) => current + 1);
  };

  const continueQuiz = () => {
    if (answerIndex === null) return;
    if (questionIndex === quizQuestions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setAnswerIndex(null);
  };

  return (
    <PageFrame
      number="03"
      eyebrow="A tiny game, with very easy answers"
      title={<>A few cute <em>questions</em> for you</>}
      subtitle="No wrong answers here, Jaan — har jawab mein dher sara pyaar hai."
    >
      {finished ? (
        <div className="quiz-finish glass-card">
          <span className="quiz-finish-sparkle" aria-hidden="true">✧</span>
          <div className="quiz-score-seal"><strong>{score}</strong><span>out of 4</span></div>
          <p className="quiz-finish-title">Quiz khatam, lekin Amna ki tareef kabhi khatam nahi hogi!</p>
          <p className="quiz-finish-copy">Tum har jawab se zyada special ho. Ye toh bas ek choti si baat thi 💕</p>
          <Link to="/reasons" className="button-primary page-cta"><span>Tell me why ❤️</span><span className="button-arrow" aria-hidden="true">→</span></Link>
        </div>
      ) : question ? (
        <div className="quiz-card glass-card">
          <div className="quiz-card-topline">
            <span className="quiz-mini-label"><span>♡</span> Sannan's little quiz</span>
            <span className="quiz-counter">0{questionIndex + 1}<i> / 04</i></span>
          </div>
          <div className="quiz-progress-dots" aria-hidden="true">
            {quizQuestions.map((item, index) => <span className={index <= questionIndex ? "dot-active" : ""} key={item.question} />)}
          </div>
          <h2 className="quiz-question">{question.question}</h2>
          <div className="quiz-options">
            {question.options.map((option, index) => (
              <button
                key={option.label}
                type="button"
                className={`quiz-option ${answerIndex === index ? "is-selected" : ""}`}
                onClick={() => chooseAnswer(index)}
                disabled={answerIndex !== null}
                aria-pressed={answerIndex === index}
              >
                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                <span>{option.label}</span>
                <span className="option-heart" aria-hidden="true">{answerIndex === index ? "♥" : "♡"}</span>
              </button>
            ))}
          </div>
          {answerIndex !== null && (
            <div className="quiz-reaction" role="status">
              <span className="reaction-sparkle" aria-hidden="true">✧</span>
              <p>{question.options[answerIndex]?.reply ?? "Tumhara har jawab mere liye pyara hai 💗"}</p>
            </div>
          )}
          <div className="quiz-card-bottom">
            <span className="quiz-no-pressure">Just for fun <span>♡</span></span>
            <button type="button" className="button-primary quiz-next" onClick={continueQuiz} disabled={answerIndex === null}>
              <span>{questionIndex === quizQuestions.length - 1 ? "See my result 💝" : "Next question"}</span><span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      ) : null}
    </PageFrame>
  );
}

function ReasonsPage() {
  const [flipped, setFlipped] = useState<number[]>([]);
  const toggleCard = (index: number) => {
    setFlipped((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  };

  return (
    <PageFrame
      number="04"
      eyebrow="Little things, a very big feeling"
      title={<>Amna, tum itni <em>special</em> kyun ho?</>}
      subtitle="Har card mein ek choti si baat — tap karke dil se parhna."
    >
      <div className="reasons-grid">
        {reasons.map((reason, index) => {
          const isFlipped = flipped.includes(index);
          return (
            <button
              className={`reason-card ${isFlipped ? "is-flipped" : ""}`}
              type="button"
              aria-pressed={isFlipped}
              aria-label={`${isFlipped ? "Close" : "Open"} reason ${index + 1}`}
              onClick={() => toggleCard(index)}
              key={reason}
            >
              <span className="reason-card-inner">
                <span className="reason-card-front">
                  <span className="reason-flower" aria-hidden="true">{["✿", "❀", "✧", "♡", "✦", "☼", "♥"][index] ?? "♡"}</span>
                  <span className="reason-number">A LITTLE REASON · 0{index + 1}</span>
                  <span className="reason-invite">Tap to unfold <span aria-hidden="true">↗</span></span>
                </span>
                <span className="reason-card-back">
                  <span className="reason-back-heart" aria-hidden="true">♡</span>
                  <span>{reason}</span>
                  <span className="reason-signoff">always, Sannan</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="reasons-note"><span>✦</span> And meri list? Woh toh kabhi khatam hi nahi hoti. <span>✦</span></div>
    </PageFrame>
  );
}

function LetterPage() {
  const [heartBurstId, setHeartBurstId] = useState(0);
  const [heartSent, setHeartSent] = useState(false);

  const sendHearts = () => {
    setHeartSent(true);
    setHeartBurstId((current) => current + 1);
  };

  return (
    <PageFrame
      number="05"
      eyebrow="A note, from my heart to yours"
      title={<>A little <em>letter</em> for you</>}
      subtitle="Kuch baatein dil mein rehti hain — aaj thori si likh di."
    >
      {heartSent && <ConfettiBurst id={heartBurstId} />}
      <div className="letter-wrap">
        <span className="letter-flower flower-top" aria-hidden="true">✿</span>
        <span className="letter-flower flower-bottom" aria-hidden="true">❀</span>
        <div className="letter-paper">
          <div className="letter-paper-top"><span>A little handwritten note</span><span aria-hidden="true">✦ &nbsp;♡ &nbsp;✦</span></div>
          <h2>Dear Amna <span>❤️</span></h2>
          <div className="letter-body">
            <p>Pata hai, kuch log zindagi mein aise aate hain jo dheere dheere bohat special ban jate hain. Tum bhi unhi logon mein se ho.</p>
            <p>Tum sirf meri best friend nahi ho, tum meri khushi, mera sukoon aur meri bohat pyari dost ho.</p>
            <p>Main shayad har baar words mein express nahi kar pata ke tum mere liye kitni important ho, lekin dil se chahta hoon ke tum hamesha khush raho.</p>
            <p>Tumhari life mein kabhi khushiyon ki kami na ho. Tumhare har khwab ko manzil mile. Tumhari aankhon mein hamesha chamak aur chehre par muskurahat rahe.</p>
            <p>Aur haan, chahe kitni bhi nok jhok ho, meri taraf se tumhari importance kabhi kam nahi hogi.</p>
            <p className="letter-birthday-line">Happy Birthday meri Jaan, meri pyari Amna!</p>
            <p>Hamesha khush rehna.</p>
          </div>
          <div className="letter-signature"><span>With lots of love,</span><strong>Tumhara Sannan <i>❤️</i></strong></div>
          <span className="letter-stamp" aria-hidden="true">for<br />you</span>
        </div>
      </div>
      <button type="button" className="button-primary page-cta hearts-button" onClick={sendHearts}>
        <span>{heartSent ? "A million hearts, all yours 💗" : "Send a million hearts 💗"}</span><span className="button-arrow" aria-hidden="true">{heartSent ? "♥" : "→"}</span>
      </button>
    </PageFrame>
  );
}

function GardenPage() {
  const gallery = useContext(GalleryContext);
  if (!gallery) throw new Error("The memory garden needs its shared photo collection.");

  return (
    <PageFrame
      number="06"
      eyebrow="A scrapbook with room for your memories"
      title={<>Our little <em>memory garden</em></>}
      subtitle="Apni favourite photos add karo — har frame tumhari choice ka intezaar kar raha hai."
    >
      <div className="garden-intro"><span className="garden-intro-flower" aria-hidden="true">✿</span><span>Blank frames, ready for your real favourite moments.</span><span className="garden-intro-sparkle" aria-hidden="true">✧</span></div>
      <div className="memory-grid">
        {memoryCaptions.map((caption, index) => {
          const photo = gallery.photos[index] ?? null;
          const inputId = `memory-photo-${index + 1}`;
          const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
            const file = event.currentTarget.files?.[0];
            if (!file) return;
            gallery.updatePhoto(index, { src: URL.createObjectURL(file), name: file.name });
            event.currentTarget.value = "";
          };

          return (
            <article className={`polaroid polaroid-${index + 1}`} key={caption}>
              <div className="polaroid-photo-area">
                {photo ? (
                  <img className="uploaded-memory" src={photo.src} alt={`Photo you added: ${photo.name}`} />
                ) : (
                  <div className="empty-photo-mark" aria-hidden="true">
                    <span className="empty-photo-sun">☼</span><span className="empty-photo-hill hill-one" /><span className="empty-photo-hill hill-two" />
                    <span className="empty-photo-heart">♡</span>
                  </div>
                )}
                <input id={inputId} className="photo-input" type="file" accept="image/*" aria-label={`Choose a photo for ${caption}`} onChange={handlePhoto} />
                <label className="photo-change" htmlFor={inputId}>
                  <span aria-hidden="true">{photo ? "↻" : "+"}</span>{photo ? "Change photo" : "Add your photo"}
                </label>
              </div>
              <div className="polaroid-caption"><span>{caption}</span><span aria-hidden="true">{["♡", "✿", "✦", "♥"][index] ?? "♡"}</span></div>
            </article>
          );
        })}
      </div>
      <p className="garden-private-note"><span aria-hidden="true">♡</span> Photos you choose are shown in this open browser session; nothing is uploaded anywhere.</p>
    </PageFrame>
  );
}

function CakePage() {
  const [blown, setBlown] = useState(false);
  const [burstId, setBurstId] = useState(0);

  const blowCandles = () => {
    if (blown) return;
    setBlown(true);
    setBurstId((current) => current + 1);
  };

  return (
    <PageFrame
      number="07"
      eyebrow="A wish is waiting just for you"
      title={<>Make a wish, <em>Amna</em>! 🎂</>}
      subtitle="Aankhein band karo, Jaan — jo dil chahe woh wish maang lo."
    >
      {blown && <ConfettiBurst id={burstId} />}
      <div className={`cake-party ${blown ? "candles-blown" : ""}`}>
        <div className="cake-stage">
          <span className="cake-party-spark party-spark-one" aria-hidden="true">✦</span>
          <span className="cake-party-spark party-spark-two" aria-hidden="true">✧</span>
          <span className="cake-party-spark party-spark-three" aria-hidden="true">♡</span>
          <div className="cake-stand" aria-hidden="true" />
          <div className="birthday-cake" aria-label="A pink birthday cake with three candles">
            <div className="cake-candles" aria-hidden="true">
              {[0, 1, 2].map((candle) => (
                <span className={`candle candle-${candle + 1}`} key={candle}>
                  <i className="candle-flame" />
                  {blown && <i className="candle-smoke" />}
                </span>
              ))}
            </div>
            <div className="cake-top"><span>♡</span><span>✦</span><span>♡</span></div>
            <div className="cake-layer cake-layer-top"><span className="icing-drip drip-a" /><span className="icing-drip drip-b" /><span className="icing-drip drip-c" /><span className="icing-drip drip-d" /><span className="cake-decoration">✿</span></div>
            <div className="cake-layer cake-layer-bottom"><span className="cake-decoration cake-decoration-left">✦</span><span className="cake-decoration cake-decoration-right">♡</span></div>
          </div>
          <div className="cake-shadow" aria-hidden="true" />
        </div>
        {!blown ? (
          <button type="button" className="button-primary page-cta blow-button" onClick={blowCandles}>
            <span>Blow the Candles ✨</span><span className="button-arrow" aria-hidden="true">→</span>
          </button>
        ) : (
          <div className="cake-celebration" role="status">
            <div className="cake-balloons" aria-hidden="true"><span>🎈</span><span>🎈</span><span>🎈</span></div>
            <p className="cake-shout">HAPPY BIRTHDAY AMNA!</p>
            <p className="cake-wish-copy">May every beautiful wish find its way to you, meri jaan. 💖</p>
            <div className="party-poppers" aria-hidden="true"><span>🎉</span><span>🎊</span><span>🎉</span><span>🎊</span></div>
          </div>
        )}
      </div>
    </PageFrame>
  );
}

function FinalPage() {
  const [celebrating, setCelebrating] = useState(false);
  const [burstId, setBurstId] = useState(1);

  useEffect(() => {
    setCelebrating(true);
  }, []);

  return (
    <PageFrame
      number="08"
      eyebrow="One last little wish, from me to you"
      title={<>Happy Birthday <em>Meri Jaan Amna!</em> ❤️</>}
      subtitle="Meri duniya ke sab se pyare sitare ke naam."
    >
      <div className="final-celebration">
        {celebrating && <ConfettiBurst id={burstId} />}
        <div className="fireworks" aria-hidden="true">
          {[0, 1, 2].map((burst) => (
            <span className={`firework firework-${burst + 1}`} key={burst}>
              {Array.from({ length: 12 }, (_, spark) => <i style={{ "--spark-angle": `${spark * 30}deg` } as CSSProperties} key={spark} />)}
            </span>
          ))}
        </div>
        <div className="final-card glass-card">
          <div className="final-card-crown" aria-hidden="true">✦ &nbsp; ♡ &nbsp; ✦</div>
          <div className="final-dua">
            <p>Allah tumhari zindagi ko hamesha khushiyon se bhar de.</p>
            <p>Tumhari har dua qabool ho.</p>
            <p>Tumhein duniya ki har woh khushi mile jiski tum haqdar ho.</p>
            <p>Tum hamesha muskurati raho.</p>
            <p>Aur tumhari zindagi ka har naya din pichlay din se zyada khoobsurat ho.</p>
          </div>
          <div className="final-divider"><span>♡</span></div>
          <p className="final-deserve">You deserve all the happiness in the world, Amna!</p>
          <div className="final-never-forget">
            <span>Never forget:</span>
            <strong>Tum bohat special ho.</strong>
            <strong>Tum bohat precious ho.</strong>
            <strong>Aur meri life mein tumhari apni ek alag jagah hai.</strong>
          </div>
          <div className="final-signoff"><span>Lots of love,</span><strong>Sannan <i>❤️</i></strong></div>
        </div>
        <div className="final-hearts" aria-hidden="true"><span>♡</span><span>♥</span><span>♡</span><span>✦</span></div>
      </div>
      <button
        type="button"
        className="button-primary page-cta replay-button"
        onClick={() => {
          setBurstId((current) => current + 1);
          setCelebrating(false);
          window.setTimeout(() => setCelebrating(true), 20);
          window.setTimeout(() => window.location.assign("/"), 500);
        }}
      >
        <span>Replay Our Little Surprise ❤️</span><span className="button-arrow" aria-hidden="true">↻</span>
      </button>
    </PageFrame>
  );
}