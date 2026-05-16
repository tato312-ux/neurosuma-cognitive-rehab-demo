function Frame({ children }) {
  return (
    <svg viewBox="0 0 180 140" className="stimulus-svg" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="cardBg" x1="0" x2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#f4fbfb" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="160" height="120" rx="24" fill="url(#cardBg)" />
      {children}
    </svg>
  );
}

const stroke = {
  stroke: "#214b5a",
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  fill: "none",
};

const fillA = { fill: "#dceef4", stroke: "#214b5a", strokeWidth: 4 };
const fillB = { fill: "#fde5b8", stroke: "#214b5a", strokeWidth: 4 };
const fillC = { fill: "#d9f0e7", stroke: "#214b5a", strokeWidth: 4 };
const fillD = { fill: "#f5dde9", stroke: "#214b5a", strokeWidth: 4 };

function SunriseCard() {
  return (
    <Frame>
      <path d="M34 95h112" {...stroke} />
      <path d="M52 95a38 38 0 0 1 76 0" {...stroke} />
      <circle cx="90" cy="72" r="18" {...fillB} />
      <path d="M90 28v16M58 42l10 10M122 42l-10 10" {...stroke} />
    </Frame>
  );
}

function BreakfastCard() {
  return (
    <Frame>
      <rect x="46" y="72" width="88" height="12" rx="6" {...fillB} />
      <path d="M60 70c0-22 11-32 30-32s30 10 30 32" {...stroke} />
      <path d="M58 52h64" {...stroke} />
      <rect x="70" y="88" width="40" height="8" rx="4" {...fillA} />
    </Frame>
  );
}

function PillCard() {
  return (
    <Frame>
      <rect x="52" y="56" width="76" height="34" rx="17" {...fillC} />
      <path d="M90 56v34" {...stroke} />
      <path d="M38 52h24M38 66h16M38 80h24" {...stroke} />
    </Frame>
  );
}

function CupCard() {
  return (
    <Frame>
      <rect x="58" y="50" width="44" height="34" rx="8" {...fillA} />
      <path d="M102 56h12c8 0 10 5 10 10s-2 10-10 10h-12" {...stroke} />
      <path d="M64 92h38" {...stroke} />
      <path d="M68 40c0-6 4-8 4-14M82 40c0-6 4-8 4-14" {...stroke} />
    </Frame>
  );
}

function KeyCard() {
  return (
    <Frame>
      <circle cx="70" cy="70" r="16" {...fillB} />
      <path d="M86 70h42l10 10-8 8h-12v-8h-10v-10z" {...fillA} />
    </Frame>
  );
}

function ScarfCard() {
  return (
    <Frame>
      <path d="M62 38c18 8 26 24 18 42 16 10 28 8 42-6 10 12 10 24 0 38" {...stroke} />
      <path d="M76 44c-6 18 0 34 18 48" {...stroke} />
    </Frame>
  );
}

function FruitCard() {
  return (
    <Frame>
      <circle cx="88" cy="76" r="24" {...fillD} />
      <path d="M88 52c2-12 10-18 24-20" {...stroke} />
      <path d="M112 32c14 2 22 10 24 22-16 0-24-6-24-22z" {...fillC} />
    </Frame>
  );
}

function PencilCard() {
  return (
    <Frame>
      <path d="M52 94l48-48 18 18-48 48H52z" {...fillB} />
      <path d="M100 46l14-14 18 18-14 14" {...fillD} />
      <path d="M52 94l10-22 12 12-22 10z" {...fillA} />
    </Frame>
  );
}

function SpeechCard() {
  return (
    <Frame>
      <rect x="40" y="42" width="76" height="40" rx="14" {...fillA} />
      <path d="M64 82l-8 18 20-14" {...fillA} />
      <path d="M124 52c10 4 16 12 16 22s-6 18-16 22" {...stroke} />
    </Frame>
  );
}

function HandsCard() {
  return (
    <Frame>
      <path d="M54 100c2-24 12-42 22-42 6 0 8 6 8 12v22" {...stroke} />
      <path d="M126 100c-2-24-12-42-22-42-6 0-8 6-8 12v22" {...stroke} />
      <path d="M74 102h32" {...stroke} />
      <circle cx="90" cy="40" r="12" {...fillC} />
    </Frame>
  );
}

function DoorCard() {
  return (
    <Frame>
      <rect x="62" y="30" width="56" height="76" rx="6" {...fillA} />
      <circle cx="104" cy="70" r="4" {...fillB} />
      <path d="M42 108h96" {...stroke} />
    </Frame>
  );
}

function TimeCard() {
  return (
    <Frame>
      <circle cx="90" cy="70" r="30" {...fillB} />
      <path d="M90 40v10M90 90v10M60 70H50M130 70h-10" {...stroke} />
      <path d="M90 70l14-12M90 70l-8 18" {...stroke} />
    </Frame>
  );
}

function BrainCard() {
  return (
    <Frame>
      <path d="M74 42c-10 0-18 8-18 18 0 4 2 8 4 12-6 4-10 12-10 20 0 12 10 22 22 22 6 0 10-2 14-6 4 4 8 6 14 6 12 0 22-10 22-22 0-8-4-16-10-20 2-4 4-8 4-12 0-10-8-18-18-18-4 0-8 2-12 4-4-2-8-4-12-4z" {...fillD} />
      <path d="M90 46v56M72 62c8 0 12 8 12 14M108 62c-8 0-12 8-12 14M74 88c8 0 10 8 16 8M106 88c-8 0-10 8-16 8" {...stroke} />
    </Frame>
  );
}

const stimulusMap = {
  despertar: { accent: "gold", emoji: "🌅", Component: SunriseCard },
  desayuno: { accent: "amber", emoji: "🍞", Component: BreakfastCard },
  taza: { accent: "amber", emoji: "☕", Component: CupCard },
  llave: { accent: "teal", emoji: "🔑", Component: KeyCard },
  bufanda: { accent: "plum", emoji: "🧣", Component: ScarfCard },
  frutas: { accent: "rose", emoji: "🍎", Component: FruitCard },
  manzana: { accent: "rose", emoji: "🍎", Component: FruitCard },
  lapiz: { accent: "gold", emoji: "✏️", Component: PencilCard },
  escritura: { accent: "gold", emoji: "✏️", Component: PencilCard },
  comunicacion: { accent: "sky", emoji: "💬", Component: SpeechCard },
  hablar: { accent: "sky", emoji: "💬", Component: SpeechCard },
  "lavarse las manos": { accent: "teal", emoji: "🧼", Component: HandsCard },
  "salir de casa": { accent: "sky", emoji: "🚪", Component: DoorCard },
  "medicacion diaria": { accent: "mint", emoji: "💊", Component: PillCard },
  medicacion: { accent: "mint", emoji: "💊", Component: PillCard },
  manana: { accent: "gold", emoji: "🕒", Component: TimeCard },
  tarde: { accent: "gold", emoji: "🕒", Component: TimeCard },
  noche: { accent: "gold", emoji: "🕒", Component: TimeCard },
  default: { accent: "sky", emoji: "🧠", Component: BrainCard },
};

export function getStimulusDefinition(label) {
  const normalized = label.toLowerCase();
  const exact = stimulusMap[normalized];
  if (exact) {
    return exact;
  }

  const foundKey = Object.keys(stimulusMap).find(
    (key) => key !== "default" && normalized.includes(key),
  );
  return foundKey ? stimulusMap[foundKey] : stimulusMap.default;
}
