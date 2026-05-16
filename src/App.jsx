import { useEffect, useMemo, useRef, useState } from "react";
import { getStimulusDefinition } from "./stimuli";

const STORAGE_KEY = "neurosuma-session";
const CHANNEL_NAME = "neurosuma-clinic";
const DEFAULT_ROOM_ID = "demo-room";

const MODULES = [
  {
    id: "memory",
    title: "Orientacion y memoria reciente",
    patientTitle: "Sesion de memoria reciente",
    domain: "Memoria amnesica temprana",
    description:
      "Refuerza recuerdo de informacion reciente, asociacion simple y orientacion temporal breve.",
    goals: ["Memoria reciente", "Atencion sostenida", "Orientacion"],
    seed: 17,
    tasks: [
      {
        prompt: "Observa estos tres elementos durante unos segundos.",
        display: ["Taza", "Llave", "Bufanda"],
        question: "Cual de estos elementos viste hace un momento?",
        options: ["Taza", "Escoba", "Zapato", "Sombrero"],
        answer: "Taza",
      },
      {
        prompt: "Piensa en una rutina de la manana.",
        display: ["Despertar", "Desayuno", "Medicacion"],
        question: "Que actividad suele ocurrir despues de despertar?",
        options: ["Desayuno", "Dormir", "Cena", "Paseo nocturno"],
        answer: "Desayuno",
      },
      {
        prompt: "Recuerda la orientacion temporal basica.",
        display: ["Manana", "Tarde", "Noche"],
        question: "Si el sol se esta ocultando, que momento del dia corresponde?",
        options: ["Tarde", "Medianoche", "Amanecer", "Madrugada"],
        answer: "Tarde",
      },
    ],
  },
  {
    id: "language",
    title: "Lenguaje funcional y reconocimiento",
    patientTitle: "Sesion de lenguaje cotidiano",
    domain: "Lenguaje y reconocimiento semantico",
    description:
      "Trabaja reconocimiento palabra-imagen conceptual, acceso semantico y lenguaje cotidiano.",
    goals: ["Lenguaje funcional", "Reconocimiento semantico", "Comprension verbal"],
    seed: 31,
    tasks: [
      {
        prompt: "Observa la categoria propuesta.",
        display: ["Frutas"],
        question: "Cual palabra pertenece a la categoria Frutas?",
        options: ["Manzana", "Silla", "Camisa", "Puerta"],
        answer: "Manzana",
      },
      {
        prompt: "Piensa en objetos de uso diario.",
        display: ["Escritura"],
        question: "Que objeto se usa para escribir?",
        options: ["Lapiz", "Almohada", "Plato", "Toalla"],
        answer: "Lapiz",
      },
      {
        prompt: "Relaciona acciones con el lenguaje.",
        display: ["Comunicacion"],
        question: "Que verbo se relaciona mejor con comunicarse?",
        options: ["Hablar", "Saltar", "Nadar", "Dormir"],
        answer: "Hablar",
      },
    ],
  },
  {
    id: "routine",
    title: "Secuenciacion de rutina diaria",
    patientTitle: "Sesion de actividad diaria",
    domain: "Funcion ejecutiva funcional",
    description:
      "Estimula secuenciacion, planificacion simple y autonomia en actividades cotidianas.",
    goals: ["Secuenciacion", "Planificacion", "Autonomia funcional"],
    seed: 49,
    tasks: [
      {
        prompt: "Observa la actividad diaria.",
        display: ["Lavarse las manos"],
        question: "Que paso suele ir primero?",
        options: ["Abrir el grifo", "Secarse las manos", "Cerrar la puerta", "Guardar el jabon"],
        answer: "Abrir el grifo",
      },
      {
        prompt: "Piensa en prepararte para salir.",
        display: ["Salir de casa"],
        question: "Que accion tiene mas sentido antes de salir?",
        options: ["Tomar las llaves", "Apagar la almohada", "Cerrar los ojos", "Quitar el plato"],
        answer: "Tomar las llaves",
      },
      {
        prompt: "Visualiza el momento de tomar medicacion.",
        display: ["Medicacion diaria"],
        question: "Que ayuda a mantener la rutina?",
        options: ["Seguir un horario", "Esconder las pastillas", "Cambiar de hora cada dia", "Omitir el agua"],
        answer: "Seguir un horario",
      },
    ],
  },
];

function getViewFromLocation() {
  const url = new URL(window.location.href);
  const view = url.searchParams.get("view");
  return view === "doctor" || view === "patient" ? view : "home";
}

function mulberry32(seed) {
  let value = seed;
  return function random() {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toPath(points, width = 640, height = 190) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  return points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width;
      const y = height - ((point - min) / (max - min || 1)) * height;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function buildMetrics(moduleId, stage, score, taskIndex) {
  const moduleBias = {
    memory: { theta: 3, alpha: -1, coherence: -2 },
    language: { theta: 2, alpha: 1, coherence: 0 },
    routine: { theta: 1, alpha: 0, coherence: 2 },
  }[moduleId];

  const normalizedScore = Math.max(0, Math.min(100, score));
  if (stage === "idle") {
    return {
      theta: 46 + moduleBias.theta,
      alpha: 18 + moduleBias.alpha,
      beta: 12,
      coherence: 35 + moduleBias.coherence,
      thetaAlphaRatio: 2.55,
      peakAlpha: 8.2,
    };
  }

  if (stage === "training") {
    return {
      theta: 42 + moduleBias.theta - taskIndex,
      alpha: 22 + moduleBias.alpha + Math.round(normalizedScore / 30),
      beta: 15 + Math.round(normalizedScore / 40),
      coherence: 44 + moduleBias.coherence + taskIndex * 3,
      thetaAlphaRatio: Number((1.9 - normalizedScore / 250).toFixed(2)),
      peakAlpha: Number((8.7 + normalizedScore / 100).toFixed(1)),
    };
  }

  return {
    theta: 29 + moduleBias.theta - Math.round(normalizedScore / 25),
    alpha: 33 + moduleBias.alpha + Math.round(normalizedScore / 18),
    beta: 18 + Math.round(normalizedScore / 35),
    coherence: 63 + moduleBias.coherence + Math.round(normalizedScore / 20),
    thetaAlphaRatio: Number((1.18 - normalizedScore / 400).toFixed(2)),
    peakAlpha: Number((9.6 + normalizedScore / 120).toFixed(1)),
  };
}

function buildWavePoints(seed, stage, tick, metrics) {
  const points = [];
  const length = 160;
  const random = mulberry32(seed + tick);
  for (let index = 0; index < length; index += 1) {
    const x = index / 7 + tick / 10;
    const theta = (metrics.theta / 2.4) * Math.sin(x * 0.48);
    const alpha = (metrics.alpha / 1.9) * Math.sin(x * 1.08);
    const beta = (metrics.beta / 2.8) * Math.sin(x * 1.85);
    const noiseBase = stage === "recovery" ? 3.5 : stage === "training" ? 6 : 10;
    const drift = stage === "idle" ? 6 * Math.cos(x * 1.2) : 2 * Math.cos(x * 1.45);
    const noise = (random() - 0.5) * noiseBase;
    points.push(theta + alpha + beta + drift + noise);
  }
  return points;
}

function buildComparison(moduleId, performanceScore, seed) {
  const beforeMetrics = buildMetrics(moduleId, "idle", 0, 0);
  const afterMetrics = buildMetrics(moduleId, "recovery", performanceScore, 2);
  return {
    before: {
      points: buildWavePoints(seed, "idle", 4, beforeMetrics),
      metrics: beforeMetrics,
    },
    after: {
      points: buildWavePoints(seed + 1, "recovery", 9, afterMetrics),
      metrics: afterMetrics,
    },
  };
}

function buildDoctorSummary(moduleConfig, score, metrics, taskIndex) {
  if (score >= 85) {
    return `Buena respuesta en ${moduleConfig.domain.toLowerCase()}. Se puede repetir con una carga ligeramente mayor o ampliar la sesion funcional.`;
  }
  if (score >= 65) {
    return `Respuesta parcial. Conviene mantener ${moduleConfig.title.toLowerCase()} con bloques cortos y reforzar instrucciones simples.`;
  }
  return `Se observaron dificultades en el bloque ${taskIndex + 1}. Recomendable reducir distractores y repetir la misma via de estimulacion.`;
}

function getInitialSession() {
  return {
    selectedModuleId: MODULES[0].id,
    stage: "idle",
    taskIndex: 0,
    score: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    completedModuleIds: [],
    lastCompleted: null,
    performanceLabel: "Sin sesion iniciada",
    doctorSummary:
      "Seleccione un modulo y observe el basal EEG conceptual antes de iniciar la estimulacion.",
    comparison: null,
    updatedAt: Date.now(),
  };
}

function loadSession() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : getInitialSession();
  } catch {
    return getInitialSession();
  }
}

function getRoomId() {
  const url = new URL(window.location.href);
  return url.searchParams.get("room") || DEFAULT_ROOM_ID;
}

function getWebSocketUrl() {
  const url = new URL(window.location.href);
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = url.searchParams.get("wsHost") || window.location.hostname || "localhost";
  const port = url.searchParams.get("wsPort") || "8787";
  return `${protocol}//${host}:${port}`;
}

function useSyncedSession() {
  const [session, setSession] = useState(loadSession);
  const channelRef = useRef(null);
  const socketRef = useRef(null);
  const roomIdRef = useRef(getRoomId());
  const [syncMeta, setSyncMeta] = useState({
    mode: "local",
    connected: false,
    roomId: roomIdRef.current,
    transportLabel: "Sincronizacion local",
  });

  useEffect(() => {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        setSession(event.data);
      };
      channelRef.current = channel;
      return () => channel.close();
    }
    return undefined;
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        setSession(JSON.parse(event.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    let reconnectTimer;

    function connectSocket() {
      try {
        const socket = new WebSocket(getWebSocketUrl());
        socketRef.current = socket;

        socket.addEventListener("open", () => {
          setSyncMeta({
            mode: "websocket",
            connected: true,
            roomId: roomIdRef.current,
            transportLabel: "WebSocket en red",
          });
          socket.send(
            JSON.stringify({
              type: "join",
              roomId: roomIdRef.current,
            }),
          );
        });

        socket.addEventListener("message", (event) => {
          const payload = JSON.parse(event.data);
          if (payload.type === "joined" && payload.session) {
            setSession(payload.session);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.session));
          }
          if (payload.type === "session-update" && payload.roomId === roomIdRef.current) {
            setSession(payload.session);
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.session));
          }
        });

        socket.addEventListener("close", () => {
          setSyncMeta((current) => ({
            ...current,
            mode: "local",
            connected: false,
            transportLabel: "Sincronizacion local",
          }));
          reconnectTimer = window.setTimeout(connectSocket, 2500);
        });

        socket.addEventListener("error", () => {
          setSyncMeta((current) => ({
            ...current,
            mode: "local",
            connected: false,
            transportLabel: "Sincronizacion local",
          }));
          socket.close();
        });
      } catch {
        setSyncMeta((current) => ({
          ...current,
          mode: "local",
          connected: false,
          transportLabel: "Sincronizacion local",
        }));
      }
    }

    connectSocket();

    return () => {
      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  const updateSession = (producer) => {
    setSession((current) => {
      const next = typeof producer === "function" ? producer(current) : producer;
      const stamped = { ...next, updatedAt: Date.now() };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
      if (channelRef.current) {
        channelRef.current.postMessage(stamped);
      }
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(
          JSON.stringify({
            type: "session-update",
            roomId: roomIdRef.current,
            session: stamped,
          }),
        );
      }
      return stamped;
    });
  };

  return [session, updateSession, syncMeta];
}

function StimulusIllustration({ label }) {
  const theme = getStimulusDefinition(label);
  const Illustration = theme.Component;

  return (
    <div className={`stimulus-image ${theme.accent}`} aria-hidden="true">
      <div className="stimulus-emoji">{theme.emoji}</div>
      <Illustration />
    </div>
  );
}

function StimulusGallery({ items }) {
  return (
    <div className="stimulus-gallery">
      {items.map((item) => (
        <div key={item} className="stimulus-card">
          <StimulusIllustration label={item} />
          <strong>{item}</strong>
        </div>
      ))}
    </div>
  );
}

function MetricCard({ label, value, helper }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{helper}</small>
    </div>
  );
}

function WavePanel({ title, subtitle, points, metrics, tone = "before" }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">{subtitle}</p>
          <h3>{title}</h3>
        </div>
        <span className={`pill ${tone}`}>{tone === "after" ? "Organizacion post sesion" : "Basal / carga actual"}</span>
      </div>
      <svg viewBox="0 0 640 190" className="wave-svg" role="img" aria-label={title}>
        <path d={toPath(points)} className={`wave-path ${tone}`} />
      </svg>
      <div className="metric-grid compact">
        <MetricCard label="Theta" value={`${metrics.theta}%`} helper="Actividad lenta" />
        <MetricCard label="Alpha" value={`${metrics.alpha}%`} helper="Organizacion atencional" />
        <MetricCard label="Beta" value={`${metrics.beta}%`} helper="Activacion cognitiva" />
        <MetricCard label="Coherencia" value={`${metrics.coherence}%`} helper="Sincronia global" />
        <MetricCard label="Theta/Alpha" value={metrics.thetaAlphaRatio} helper="Carga neurocognitiva" />
        <MetricCard label="Pico alfa" value={`${metrics.peakAlpha} Hz`} helper="Frecuencia dominante" />
      </div>
    </section>
  );
}

function ComparisonPanel({ comparison }) {
  if (!comparison) {
    return (
      <section className="panel empty-state">
        La comparacion antes y despues aparecera al completar un modulo de estimulacion.
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Comparacion clinica</p>
          <h3>Antes y despues de la sesion</h3>
        </div>
      </div>
      <div className="comparison-grid">
        <WavePanel
          title="Antes de la estimulacion"
          subtitle="Basal conceptual"
          points={comparison.before.points}
          metrics={comparison.before.metrics}
          tone="before"
        />
        <WavePanel
          title="Despues de la estimulacion"
          subtitle="Respuesta conceptual"
          points={comparison.after.points}
          metrics={comparison.after.metrics}
          tone="after"
        />
      </div>
    </section>
  );
}

function PatientExercise({ session, updateSession }) {
  const moduleConfig = MODULES.find((entry) => entry.id === session.selectedModuleId);
  const task = moduleConfig.tasks[session.taskIndex];

  function selectModule(moduleId) {
    updateSession((current) => ({
      ...current,
      selectedModuleId: moduleId,
      stage: "idle",
      taskIndex: 0,
      score: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      performanceLabel: "Basal listo",
      doctorSummary:
        "Modulo cambiado. El profesional puede revisar basal y luego iniciar la sesion guiada.",
      comparison: null,
      lastCompleted: null,
    }));
  }

  function startSession() {
    updateSession((current) => ({
      ...current,
      stage: "training",
      taskIndex: 0,
      score: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      performanceLabel: "Sesion activa",
      doctorSummary: `Sesion activa en ${moduleConfig.title.toLowerCase()}.`,
      comparison: null,
    }));
  }

  function answer(option) {
    const isCorrect = option === task.answer;
    updateSession((current) => {
      const nextTotal = current.totalAnswers + 1;
      const nextCorrect = current.correctAnswers + (isCorrect ? 1 : 0);
      const score = Math.round((nextCorrect / nextTotal) * 100);
      const isLastTask = current.taskIndex === moduleConfig.tasks.length - 1;

      if (isLastTask) {
        const comparison = buildComparison(moduleConfig.id, score, moduleConfig.seed);
        const postMetrics = buildMetrics(moduleConfig.id, "recovery", score, current.taskIndex);
        return {
          ...current,
          stage: "recovery",
          score,
          correctAnswers: nextCorrect,
          totalAnswers: nextTotal,
          performanceLabel: score >= 80 ? "Respuesta favorable" : "Respuesta parcial",
          doctorSummary: buildDoctorSummary(moduleConfig, score, postMetrics, current.taskIndex),
          comparison,
          lastCompleted: moduleConfig.id,
          completedModuleIds: Array.from(new Set([...current.completedModuleIds, moduleConfig.id])),
        };
      }

      return {
        ...current,
        taskIndex: current.taskIndex + 1,
        score,
        correctAnswers: nextCorrect,
        totalAnswers: nextTotal,
        performanceLabel: isCorrect ? "Estimulo resuelto" : "Se requiere apoyo",
        doctorSummary: isCorrect
          ? `Buen avance en ${moduleConfig.domain.toLowerCase()}. Continuar al siguiente bloque.`
          : `Se detecto error en ${moduleConfig.domain.toLowerCase()}. Mantener instrucciones simples.`,
      };
    });
  }

  function resetCurrentModule() {
    updateSession((current) => ({
      ...current,
      stage: "idle",
      taskIndex: 0,
      score: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      performanceLabel: "Basal listo",
      doctorSummary: "Sesion reiniciada. Preparar nuevo basal antes de comenzar.",
      comparison: null,
    }));
  }

  return (
    <main className="patient-shell">
      <section className="patient-hero panel">
        <div>
          <p className="eyebrow">Paciente</p>
          <h1>Estimulación cognitiva guiada</h1>
          <p className="hero-text">
            Sesiones breves de memoria, lenguaje y rutina diaria para Alzheimer temprano y deterioro
            cognitivo amnésico temprano.
          </p>
        </div>
        <div className="module-badges">
          {moduleConfig.goals.map((goal) => (
            <span key={goal}>{goal}</span>
          ))}
        </div>
      </section>

      <section className="patient-layout">
        <aside className="panel module-selector">
          <p className="eyebrow">Modulos</p>
          <h3>Seleccion clinica</h3>
          {MODULES.map((moduleEntry) => (
            <button
              key={moduleEntry.id}
              className={`selector-card ${moduleEntry.id === session.selectedModuleId ? "active" : ""}`}
              onClick={() => selectModule(moduleEntry.id)}
              type="button"
            >
              <strong>{moduleEntry.title}</strong>
              <span>{moduleEntry.description}</span>
            </button>
          ))}
        </aside>

        <section className="panel exercise-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">{moduleConfig.domain}</p>
              <h2>{moduleConfig.patientTitle}</h2>
            </div>
            <span className="session-tag">{session.performanceLabel}</span>
          </div>

          {session.stage === "idle" ? (
            <div className="exercise-intro">
              <p>{moduleConfig.description}</p>
              <div className="prompt-box">
                <strong>Hoy trabajaremos:</strong>
                <span>{moduleConfig.goals.join(" · ")}</span>
              </div>
              <button className="primary-button" onClick={startSession} type="button">
                Iniciar sesion
              </button>
            </div>
          ) : session.stage === "training" ? (
            <div className="exercise-stage">
              <div className="prompt-box">
                <strong>{task.prompt}</strong>
                <span>{task.display.join(" · ")}</span>
              </div>
              <StimulusGallery items={task.display} />
              <div className="question-box">{task.question}</div>
              <div className="option-grid">
                {task.options.map((option) => (
                  <button key={option} className="patient-option" onClick={() => answer(option)} type="button">
                    {option}
                  </button>
                ))}
              </div>
              <p className="progress-copy">
                Ejercicio {session.taskIndex + 1} de {moduleConfig.tasks.length}
              </p>
            </div>
          ) : (
            <div className="exercise-summary">
              <div className="summary-score">{session.score}/100</div>
              <p>
                Sesion completada. Gracias por participar. Puedes descansar y continuar cuando el
                profesional lo indique.
              </p>
              <button className="primary-button" onClick={resetCurrentModule} type="button">
                Preparar nueva sesion
              </button>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function DoctorDashboard({ session, updateSession, tick, openPatientWindow, syncMeta }) {
  const moduleConfig = MODULES.find((entry) => entry.id === session.selectedModuleId);
  const metrics = buildMetrics(moduleConfig.id, session.stage, session.score, session.taskIndex);
  const liveWave = useMemo(
    () => buildWavePoints(moduleConfig.seed, session.stage, tick, metrics),
    [moduleConfig.id, moduleConfig.seed, session.stage, tick, metrics.theta, metrics.alpha, metrics.beta],
  );
  const secondsSinceUpdate = Math.max(0, Math.round((Date.now() - session.updatedAt) / 1000));
  const syncStatus = secondsSinceUpdate < 4 ? "Sincronizacion activa" : "Esperando actividad del paciente";

  function resetAll() {
    updateSession(getInitialSession());
  }

  return (
    <main className="doctor-shell">
      <section className="doctor-hero panel">
        <div>
          <p className="eyebrow">Profesional de salud</p>
          <h1>Monitoreo neurofisiologico complementario</h1>
          <p className="hero-text">
            Seguimiento de estimulacion cognitiva funcional para Alzheimer temprano con señales EEG
            sinteticas, biomarcadores resumidos y comparacion antes/despues.
          </p>
        </div>
        <div className="doctor-actions">
          <button className="secondary-button" onClick={openPatientWindow} type="button">
            Abrir vista paciente
          </button>
          <button className="ghost-button strong" onClick={resetAll} type="button">
            Reiniciar sesion
          </button>
        </div>
      </section>

      <section className="doctor-grid">
        <WavePanel
          title={`Ondas en vivo: ${moduleConfig.title}`}
          subtitle={
            session.stage === "training"
              ? "Durante estimulacion"
              : session.stage === "recovery"
                ? "Post sesion"
                : "Basal conceptual"
          }
          points={liveWave}
          metrics={metrics}
          tone={session.stage === "recovery" ? "after" : "before"}
        />

        <section className="panel doctor-side">
          <p className="eyebrow">Resumen de sesion</p>
          <h3>{moduleConfig.domain}</h3>
          <div className="sync-strip">
            <span className={`sync-dot ${secondsSinceUpdate < 4 ? "online" : "idle"}`} />
            <strong>{syncStatus}</strong>
            <small>Ultima actualizacion: hace {secondsSinceUpdate}s</small>
            <small>
              Canal: {syncMeta.transportLabel} · Sala: {syncMeta.roomId}
            </small>
          </div>
          <div className="metric-grid">
            <MetricCard label="Modulo" value={moduleConfig.title} helper="Ruta activa" />
            <MetricCard
              label="Etapa"
              value={
                session.stage === "idle"
                  ? "Basal"
                  : session.stage === "training"
                    ? "Entrenamiento"
                    : "Recuperacion"
              }
              helper="Estado actual"
            />
            <MetricCard label="Aciertos" value={`${session.correctAnswers}/${session.totalAnswers || 0}`} helper="Desempeno" />
            <MetricCard label="Indice funcional" value={`${session.score}/100`} helper="Score de sesion" />
          </div>
          <div className="doctor-note">
            <strong>Interpretacion:</strong>
            <p>{session.doctorSummary}</p>
            <p>
              La sincronizacion ya puede funcionar por red con WebSocket entre dispositivos distintos.
              Las ondas EEG siguen siendo una simulacion conceptual; para clinica real haria falta
              adquisicion EEG y un backend de procesamiento.
            </p>
          </div>
        </section>
      </section>

      <ComparisonPanel comparison={session.comparison} />
    </main>
  );
}

function Home({ setView, openPatientWindow, openDoctorWindow }) {
  return (
    <main className="home-shell">
      <section className="panel home-hero">
        <p className="eyebrow">NeuroSuma</p>
        <h1>Estimulación cognitiva funcional para Alzheimer temprano</h1>
        <p className="hero-text">
          Plataforma conceptual para sesiones breves de memoria, lenguaje y rutina diaria con
          monitoreo profesional paralelo de biomarcadores EEG resumidos.
        </p>
        <div className="home-actions">
          <button className="primary-button" onClick={() => setView("patient")} type="button">
            Entrar como paciente
          </button>
          <button className="secondary-button" onClick={() => setView("doctor")} type="button">
            Entrar como profesional
          </button>
        </div>
      </section>

      <section className="home-grid">
        <div className="panel">
          <p className="eyebrow">Vista paciente</p>
          <h3>Solo estimulación</h3>
          <p>El paciente ve una interfaz limpia con sesiones guiadas, instrucciones simples y feedback breve.</p>
          <button className="ghost-button strong" onClick={openPatientWindow} type="button">
            Abrir en otra ventana
          </button>
        </div>
        <div className="panel">
          <p className="eyebrow">Vista profesional</p>
          <h3>Ondas y seguimiento</h3>
          <p>El profesional observa ondas en vivo, theta, alpha, coherencia, comparacion antes/despues y score funcional.</p>
          <button className="ghost-button strong" onClick={openDoctorWindow} type="button">
            Abrir en otra ventana
          </button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [view, setView] = useState(getViewFromLocation);
  const [session, updateSession, syncMeta] = useSyncedSession();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((current) => current + 1);
    }, 180);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onPop = () => setView(getViewFromLocation());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function changeView(nextView) {
    const url = new URL(window.location.href);
    if (nextView === "home") {
      url.searchParams.delete("view");
    } else {
      url.searchParams.set("view", nextView);
    }
    window.history.pushState({}, "", url);
    setView(nextView);
  }

  function openWindow(nextView) {
    const url = new URL(window.location.href);
    url.searchParams.set("view", nextView);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }

  if (view === "patient") {
    return <PatientExercise session={session} updateSession={updateSession} />;
  }

  if (view === "doctor") {
    return (
      <DoctorDashboard
        session={session}
        updateSession={updateSession}
        tick={tick}
        syncMeta={syncMeta}
        openPatientWindow={() => openWindow("patient")}
      />
    );
  }

  return (
    <Home
      setView={changeView}
      openPatientWindow={() => openWindow("patient")}
      openDoctorWindow={() => openWindow("doctor")}
    />
  );
}
