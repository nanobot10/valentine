import { useState, useCallback, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Heart, Stars, Sparkles, Camera, ChevronDown } from "lucide-react";

/* ─────────────────────────────────────────────
   EDITABLE SECTION — personaliza aquí
   ───────────────────────────────────────────── */

// Tus fotos desde public/fotos — edita los captions a tu gusto
const PHOTOS = [
  {
    url: "/fotos/IMG-20250418-WA0001.jpg",
    caption: "Un momento especial",
  },
  {
    url: "/fotos/IMG-20250913-WA0044.jpg",
    caption: "Siempre juntos",
  },
  {
    url: "/fotos/IMG-20251227-WA0043.jpg",
    caption: "Recuerdos de diciembre",
  },
  {
    url: "/fotos/PXL_20250123_034338320.jpg",
    caption: "Noches con usted",
  },
  {
    url: "/fotos/PXL_20250131_001950917.jpg",
    caption: "Enero inolvidable",
  },
  {
    url: "/fotos/PXL_20250207_050313229.NIGHT.jpg",
    caption: "Bajo las estrellas",
  },
  {
    url: "/fotos/PXL_20250227_194319840.PORTRAIT.jpg",
    caption: "Mi persona favorita",
  },
  {
    url: "/fotos/PXL_20250428_034855609.jpg",
    caption: "Aventuras de abril",
  },
  {
    url: "/fotos/PXL_20250503_170232405.jpg",
    caption: "Primavera juntos",
  },
  {
    url: "/fotos/PXL_20250521_011921471.MP.jpg",
    caption: "Cada momento cuenta",
  },
  {
    url: "/fotos/PXL_20250607_190625368.jpg",
    caption: "Tardes de verano",
  },
  {
    url: "/fotos/PXL_20250818_004657779.jpg",
    caption: "Agosto con usted",
  },
  {
    url: "/fotos/PXL_20251214_230706447.jpg",
    caption: "Navidad a su lado",
  },
  {
    url: "/fotos/PXL_20260208_144040309.MP.jpg",
    caption: "Nuestro ahora",
  },
];

// Edita tu mensaje romántico aquí
const LOVE_MESSAGE = `Desde el primer momento en que la vi, supe que era alguien especial.
Cada día a su lado es una nueva aventura, cada sonrisa suya ilumina mi mundo entero.

Es mi persona favorita, mi confidente, mi compañera de risas,
y la razón por la que creo en el amor verdadero.

Gracias por ser usted, por elegirme cada día,
y por hacer de lo ordinario algo extraordinario.

La amo más de lo que las palabras pueden expresar.
Feliz San Valentín, mi amor. 💕`;

// Nombre de tu persona especial
const PARTNER_NAME = "Mi Amor";

/* ─────────────────────────────────────────────
   FIN SECCIÓN EDITABLE
   ───────────────────────────────────────────── */

// ─── Floating Hearts Background ───
function FloatingHearts({ count = 20 }) {
  const hearts = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 20 + 12,
    duration: Math.random() * 8 + 10,
    delay: Math.random() * 10,
    opacity: Math.random() * 0.4 + 0.1,
    emoji: ["💕", "💗", "💖", "🩷", "💘", "✨"][Math.floor(Math.random() * 6)],
  }));

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="floating-heart"
          style={{
            left: heart.left,
            fontSize: `${heart.size}px`,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            opacity: heart.opacity,
          }}
        >
          {heart.emoji}
        </span>
      ))}
    </div>
  );
}

// ─── Confetti Burst ───
function fireConfetti() {
  const duration = 3000;
  const end = Date.now() + duration;

  const colors = ["#f43f5e", "#fb7185", "#fda4af", "#fecdd3", "#ff6b9d", "#c084fc"];

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.7 },
      colors,
      shapes: ["circle"],
      scalar: 1.2,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.7 },
      colors,
      shapes: ["circle"],
      scalar: 1.2,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };
  frame();

  // Big center burst
  setTimeout(() => {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { x: 0.5, y: 0.5 },
      colors,
      shapes: ["circle"],
      scalar: 1.5,
      gravity: 0.8,
    });
  }, 200);
}

// ─── Runaway "No" Button ───
function RunawayButton() {
  const [escaped, setEscaped] = useState(false);
  const [escapeCount, setEscapeCount] = useState(0);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const placeholderRef = useRef(null);
  const buttonRef = useRef(null);
  const escaping = useRef(false);

  const messages = [
    "No",
    "¿Segura?",
    "¡Piénselo!",
    "¡No me alcanzas!",
    "😏",
    "¡Jaja!",
    "¡Inténtalo!",
    "💨",
    "¡Ríndase!",
    "Diga que sí 🥺",
    "¡Imposible! 🏃‍♀️",
    "¡Jamás!",
    "💃",
    "¡Siga intentando!",
    "🫣",
  ];

  const escape = useCallback((e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (escaping.current) return;
    escaping.current = true;

    // On first escape, grab position from the inline placeholder
    const source = escaped ? buttonRef.current : placeholderRef.current;
    if (!source) { escaping.current = false; return; }

    const rect = source.getBoundingClientRect();
    const pad = 20;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = Math.max(rect.width, 120);
    const bh = Math.max(rect.height, 48);

    const curCX = rect.left + rect.width / 2;
    const curCY = rect.top + rect.height / 2;

    // Pick the farthest of 30 random viewport positions
    let bestX = pad, bestY = pad, bestDist = 0;
    for (let i = 0; i < 30; i++) {
      const tx = pad + Math.random() * (vw - bw - pad * 2);
      const ty = pad + Math.random() * (vh - bh - pad * 2);
      const d = Math.hypot(tx + bw / 2 - curCX, ty + bh / 2 - curCY);
      if (d > bestDist) { bestDist = d; bestX = tx; bestY = ty; }
    }

    setPos({ left: bestX, top: bestY });
    setEscaped(true);
    setEscapeCount((c) => c + 1);
    setTimeout(() => { escaping.current = false; }, 350);
  }, [escaped]);

  // Inline placeholder — visible only before first escape
  const placeholder = !escaped ? (
    <button
      ref={placeholderRef}
      onMouseEnter={escape}
      onTouchStart={escape}
      onPointerDown={escape}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); escape(e); }}
      style={{ touchAction: "none" }}
      className="px-8 py-3 bg-white/20 backdrop-blur-sm text-rose-300
                 font-semibold rounded-2xl border border-rose-200/30
                 hover:bg-white/30 transition-colors duration-300
                 cursor-pointer select-none text-base sm:text-lg"
    >
      No
    </button>
  ) : (
    <span style={{ width: 0, height: 0 }} />
  );

  // Fixed button rendered via portal — lives outside the card, never clipped
  const floatingButton = escaped
    ? createPortal(
        <button
          ref={buttonRef}
          onMouseEnter={escape}
          onTouchStart={escape}
          onPointerDown={escape}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); escape(e); }}
          onFocus={escape}
          style={{
            position: "fixed",
            left: pos.left,
            top: pos.top,
            zIndex: 9999,
            touchAction: "none",
            transition: "left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
          className="px-8 py-3 bg-white/80 backdrop-blur-md text-rose-500
                     font-semibold rounded-2xl border border-rose-300/50
                     shadow-lg shadow-rose-300/30
                     cursor-pointer select-none text-base sm:text-lg"
        >
          {messages[escapeCount % messages.length]}
        </button>,
        document.body
      )
    : null;

  return (
    <>
      {placeholder}
      {floatingButton}
    </>
  );
}

// ─── Question Card (Initial State) ───
function QuestionCard({ onAccept }) {
  const [isLeaving, setIsLeaving] = useState(false);

  const handleYes = () => {
    fireConfetti();
    setIsLeaving(true);
    setTimeout(() => onAccept(), 1500);
  };

  return (
    <motion.div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1rem",
        position: "relative",
        zIndex: 10,
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.9 }}
        animate={{
          opacity: isLeaving ? 0 : 1,
          y: isLeaving ? -30 : 0,
          scale: isLeaving ? 1.05 : 1,
        }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ maxWidth: "32rem", width: "100%", margin: "0 auto" }}
        className="glass-card-strong rounded-3xl px-6 py-10 sm:px-12 sm:py-14
                   shadow-2xl shadow-rose-200/50 text-center relative overflow-hidden"
      >
        {/* Decorative top glow */}
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-60 h-60
                        bg-rose-300/20 rounded-full blur-3xl"
        />

        {/* Heart icon */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="relative z-10 mb-6"
        >
          <Heart
            className="mx-auto text-rose-500 drop-shadow-lg"
            size={64}
            fill="currentColor"
            strokeWidth={1}
          />
        </motion.div>

        {/* Question */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="relative z-10 font-serif text-3xl sm:text-4xl font-bold
                     text-rose-800 mb-3 leading-tight"
        >
          ¿Quiere ser mi
          <br />
          <span className="text-rose-500">Valentine?</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="relative z-10 text-rose-400 text-lg mb-8 font-light"
        >
          💘 {PARTNER_NAME}, tengo algo que preguntarle...
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="relative z-10 flex flex-col sm:flex-row items-center justify-center
                     gap-5 sm:gap-6 mt-4 mb-2"
        >
          {/* Yes Button */}
          <motion.button
            onClick={handleYes}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-4 bg-gradient-to-r from-rose-500 to-pink-500
                       text-white font-bold rounded-2xl text-lg sm:text-xl
                       shadow-lg shadow-rose-400/40 hover:shadow-xl hover:shadow-rose-400/60
                       transition-shadow duration-300 cursor-pointer
                       flex items-center gap-2"
          >
            <Heart size={22} fill="white" strokeWidth={0} />
            ¡Sí, quiero!
            <Sparkles size={20} />
          </motion.button>

          {/* Runaway No Button */}
          <RunawayButton />
        </motion.div>

        {/* Subtle sparkles */}
        <motion.div
          animate={{ opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 3, delay: 1 }}
          className="absolute top-6 right-8"
        >
          <Stars size={20} className="text-rose-300" />
        </motion.div>
        <motion.div
          animate={{ opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, delay: 2 }}
          className="absolute bottom-8 left-8"
        >
          <Sparkles size={18} className="text-pink-300" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ─── Photo Card ───
function PhotoCard({ photo, index }) {
  const rotations = [-2, 1.5, -1, 2, -1.5, 1];
  const rotation = rotations[index % rotations.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 1.2,
        delay: index * 0.08,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className="photo-card group"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl
                      shadow-lg shadow-rose-200/30 bg-white p-2 sm:p-3"
      >
        <div className="overflow-hidden rounded-xl sm:rounded-2xl">
          <img
            src={photo.url}
            alt={photo.caption}
            loading="lazy"
            className="w-full h-48 sm:h-64 md:h-72 object-cover
                       group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        </div>

        {/* Caption */}
        <div className="pt-2 sm:pt-3 pb-1 px-1">
          <p
            className="text-rose-600 font-serif text-sm sm:text-base italic
                        text-center leading-snug"
          >
            {photo.caption}
          </p>
        </div>

        {/* Hover overlay */}
        <div
          className="absolute inset-2 sm:inset-3 rounded-xl sm:rounded-2xl
                        bg-gradient-to-t from-rose-500/20 to-transparent
                        opacity-0 group-hover:opacity-100 transition-opacity duration-500
                        pointer-events-none"
        />
      </div>
    </motion.div>
  );
}

// ─── Main Content (After Accept) ───
function MainContent() {

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: "easeOut" }}
      style={{ position: "relative", zIndex: 10, width: "100%" }}
    >
      {/* ── Hero Section ── */}
      <section style={{ minHeight: "100vh", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1.5rem", position: "relative" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ textAlign: "center", maxWidth: "42rem", margin: "0 auto", width: "100%" }}
        >
          {/* Decorative hearts */}
          <motion.div
            animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="mb-6"
          >
            <span className="text-5xl sm:text-7xl">💕</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-serif text-4xl sm:text-5xl md:text-7xl font-bold
                       text-white mb-6 leading-tight drop-shadow-lg"
          >
            Sabía que diría
            <br />
            <span
              className="bg-clip-text text-transparent
                           bg-gradient-to-r from-white via-rose-100 to-white"
            >
              que sí
            </span>{" "}
            <span className="inline-block">❤️</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="text-rose-100 text-lg sm:text-xl font-light mb-10 max-w-md mx-auto"
          >
            {PARTNER_NAME} ✨
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              className="flex flex-col items-center gap-2 text-white/50"
            >
              <span className="text-sm font-light tracking-widest uppercase">
                Siga bajando
              </span>
              <ChevronDown size={20} />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Love Letter Section ── */}
      <section style={{ width: "100%", paddingLeft: "1rem", paddingRight: "1rem" }} className="py-16 sm:py-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ maxWidth: "42rem", margin: "0 auto", width: "100%" }}
        >
          <div className="glass-card-strong rounded-3xl p-8 sm:p-12 shadow-xl shadow-rose-200/30 relative overflow-hidden">
            {/* Decorative corner */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-200/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-200/20 rounded-full blur-2xl" />

            <div className="relative z-10">
              <div className="flex items-center justify-center gap-3 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-300" />
                <Heart size={24} className="text-rose-400" fill="currentColor" />
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-300" />
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl text-rose-700 text-center mb-2 font-bold">
                Para usted, Tania
              </h2>
              <p className="text-center text-rose-300 text-sm mb-8 font-light tracking-wider uppercase">
                Con todo mi corazón
              </p>

              <div className="space-y-4">
                {LOVE_MESSAGE.split("\n\n").map((paragraph, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2, duration: 1.0, ease: [0.25, 0.1, 0.25, 1] }}
                    className="font-serif text-base sm:text-lg text-rose-800/80
                               leading-relaxed text-center italic"
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              <div className="flex items-center justify-center gap-3 mt-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-300" />
                <Sparkles size={20} className="text-rose-300" />
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-300" />
              </div>

              <p className="text-center mt-6 font-serif text-rose-500 text-lg">
                — Con amor, Dennis 💌
              </p>
            </div>
          </div>
        </motion.div> 
      </section>

      {/* ── Photo Gallery Section ── */}
      <section style={{ width: "100%", paddingLeft: "1rem", paddingRight: "1rem" }} className="py-16 sm:py-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ maxWidth: "64rem", margin: "0 auto", width: "100%" }}
        >
          {/* Section Header */}
          <div style={{ textAlign: "center" }} className="mb-12 sm:mb-16">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.1 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full
                         bg-white/30 backdrop-blur-sm border border-white/40
                         text-rose-700 text-sm font-medium mb-6"
            >
              <Camera size={16} />
              Nuestros Momentos
            </motion.div>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-bold mb-4 drop-shadow-lg">
              Nuestra Historia
              <span className="inline-block ml-2">📸</span>
            </h2>
            <p className="text-rose-100 text-base sm:text-lg font-light max-w-md mx-auto">
              Cada foto guarda un pedacito de nosotros
            </p>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 justify-items-center">
            {PHOTOS.map((photo, index) => (
              <PhotoCard key={index} photo={photo} index={index} />
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── La Amo Section ── */}
      <section style={{ width: "100%", padding: "5rem 1rem 4rem", textAlign: "center" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.6, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            <h2
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: "clamp(4rem, 12vw, 9rem)",
                fontWeight: 700,
                fontStyle: "italic",
                lineHeight: 1.1,
                background: "linear-gradient(135deg, #ffffff 0%, #ffe4e6 40%, #fda4af 70%, #ffffff 100%)",
                backgroundSize: "300% 300%",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 4px 30px rgba(255, 255, 255, 0.3))",
                letterSpacing: "-0.02em",
              }}
              className="animate-gradient"
            >
              La Amo
            </h2>
          </motion.div>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "6rem" }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
            style={{ height: "2px", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)", borderRadius: "999px" }}
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.2, delay: 0.8, ease: "easeOut" }}
            style={{ fontFamily: '"Playfair Display", Georgia, serif', fontStyle: "italic", fontSize: "1.25rem", color: "rgba(255,255,255,0.7)", fontWeight: 300 }}
          >
            Hoy, mañana y siempre 💕
          </motion.p>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ width: "100%", textAlign: "center", padding: "3rem 1rem" }}>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="text-4xl mb-4"
          >
            💘
          </motion.div>
          <p className="text-white/30 font-light text-xs mt-2">
            San Valentín 2026
          </p>
        </motion.div>
      </footer>
    </motion.div>
  );
}

// ─── App Root ───
export default function App() {
  const [accepted, setAccepted] = useState(false);

  return (
    <>
      {/* Fixed background that always covers the full viewport */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          transition: "background 1s ease",
        }}
        className={`${
          accepted
            ? "bg-gradient-to-br from-rose-500 via-pink-500 to-rose-600"
            : "bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200"
        } animate-gradient`}
      />

      {/* Scrollable content */}
      <div
        style={{ width: "100%", minHeight: "100vh", position: "relative", zIndex: 1, overflowX: "hidden" }}
      >
        <FloatingHearts count={accepted ? 30 : 18} />

        <AnimatePresence mode="wait">
          {!accepted ? (
            <QuestionCard key="question" onAccept={() => setAccepted(true)} />
          ) : (
            <MainContent key="main" />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
