/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  X,
} from 'lucide-react';

const HERO_VIDEO_SRC = '/assets/opt/hero-hemisferio.mp4?v=2';
const HERO_POSTER_SRC = '/assets/opt/hero-poster.webp?v=2';
const HERO_ENDFRAME_SRC = '/assets/opt/hero-endframe.webp?v=2';
const LOGO_IMAGE_SRC = '/assets/aistudio/Hemisferio_Plaza_7497f4d1.png';
const UBICACION_IMAGE_SRC = '/assets/opt/ubicacion-aerea.webp';
const CONSULTORIO_LAYOUT_SRC = '/assets/opt/consultorio-20m2.webp';
const G3_LOGO_SRC = '/assets/aistudio/g3-5_22d99fd1.png';

const PROJECT_IMAGES = {
  general: '/assets/opt/proyecto-general.webp?v=2',
  locales: '/assets/opt/proyecto-locales.webp?v=2',
  consultorios: '/assets/opt/proyecto-consultorios.webp?v=2',
  oficinas: '/assets/opt/proyecto-oficinas.webp?v=2',
} as const;

type SpaceOptionKey = 'general' | 'locales' | 'consultorios' | 'oficinas';
type SelectableSpaceKey = Exclude<SpaceOptionKey, 'general'>;

const PROJECT_IMAGE_ALT: Record<SpaceOptionKey, string> = {
  general: 'Vista panorámica de Hemisferio Plaza con sus cuatro niveles',
  locales: 'Iluminación enfocada en locales comerciales de Hemisferio Plaza',
  consultorios: 'Iluminación enfocada en consultorios médicos de Hemisferio Plaza',
  oficinas: 'Iluminación enfocada en oficinas de Hemisferio Plaza',
};

const DETAIL_BANNERS: Partial<Record<SelectableSpaceKey, { src: string; alt: string }>> = {
  locales: {
    src: '/assets/opt/banner-locales.webp',
    alt: 'Fachada ambientada de locales comerciales con cafetería, lavandería, cocina, panadería y pilates',
  },
  consultorios: {
    src: '/assets/opt/banner-consultorios.webp?v=2',
    alt: 'Fachada ambientada de consultorios y servicios médicos con psicología, laboratorio clínico, rehabilitación, fisioterapia y spa médico',
  },
};

// Pixel-aligned architectural floor polygons inside viewBox="0 0 2177 853"
const BUILDING_HOTSPOTS: readonly {
  key: SelectableSpaceKey;
  label: string;
  points: string;
}[] = [
  {
    key: 'oficinas',
    label: 'Oficinas · Tercer nivel',
    points: '312,112 492,22 885,122 885,152 965,148 1105,195 1105,232 686,215 312,168',
  },
  {
    key: 'consultorios',
    label: 'Consultorios · Segundo nivel',
    points: '175,188 312,168 686,215 1105,232 1245,272 1245,288 686,338 115,342 115,282 175,265',
  },
  {
    key: 'locales',
    label: 'Locales comerciales · Planta baja y doble altura',
    points: '115,345 686,340 1245,290 1245,540 686,558 115,585',
  },
];

const MAPS_URL = 'https://maps.app.goo.gl/5LiQW8gSW3VCmBG1A';
const WHATSAPP_NUMBER = '526673335363';
const CALL_PHONE_NUMBER = '6679600600';
const G3_WEBSITE_URL = 'https://gmas3.com.mx/';
const G3_INSTAGRAM_URL = 'https://www.instagram.com/g3arquitecturainteligente/';
const G3_FACEBOOK_URL = 'https://www.facebook.com/Gmas3Arq';
const G3_TIKTOK_URL = 'https://www.tiktok.com/@gmas3arquitectura?lang=es';

function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const NAV_LINKS = [
  { label: 'Proyecto', href: '#proyecto' },
  { label: 'Ubicación', href: '#ubicacion' },
  { label: 'Avance', href: '#avance' },
  { label: 'Contacto', href: '#contacto' },
] as const;

const HERO_HIGHLIGHTS = [
  { value: '21', label: 'Locales comerciales' },
  { value: '22', label: 'Consultorios y oficinas' },
  { value: '$1.48 MDP', label: 'Invierte desde*' },
] as const;

const SPACE_TO_INTEREST: Record<SelectableSpaceKey, string> = {
  locales: 'Locales comerciales',
  consultorios: 'Consultorios',
  oficinas: 'Oficinas',
};

const G3_DEVELOPMENTS = [
  'Adore Plaza',
  'Mia Plaza Park',
  'Manzara Loft Resort',
  'Privanzas',
  'Santara',
  'Hemisferio Tres Ríos',
  'Privanzas Natura',
  'Maison Square',
  'Privanzas Center',
  'Country Courts',
  'Hemisferio Country',
  'Puerta de Hierro',
  'La Ribera',
  'Adore Malecón',
  'BAAWE',
  'Andanza Mazatlán',
  'Condominios Privanzas',
  'Rincón Alamedas',
  'Condominios Puerta de Hierro',
] as const;

interface SpaceDetail {
  key: SelectableSpaceKey;
  label: string;
  headline: string;
  summary: string;
  metrics: readonly { label: string; value: string }[];
  whatsappMessage: string;
}

const SPACE_OPTIONS: readonly SpaceDetail[] = [
  {
    key: 'locales',
    label: 'Locales comerciales',
    headline: 'Locales comerciales en planta baja y primer nivel',
    summary:
      'Ideales para farmacia, cafetería, restaurante, pilates, tintorería, tienda orgánica o cocina económica.',
    metrics: [
      { label: 'Superficie', value: 'Desde 40 m² con opciones de doble altura' },
      { label: 'Accesibilidad', value: 'Drive thru y amplio estacionamiento para clientes' },
      { label: 'Respaldo', value: 'Régimen en condominio, escritura y administración de rentas' },
    ],
    whatsappMessage:
      'Hola, me interesa recibir información sobre los Locales Comerciales en Hemisferio Plaza.',
  },
  {
    key: 'consultorios',
    label: 'Consultorios',
    headline: 'Sé dueño de tu propio consultorio',
    summary:
      'Unidades con acabados incluidos en el corredor de mayor demanda clínica y médica de Culiacán.',
    metrics: [
      { label: 'Superficie', value: 'Módulos eficientes desde 20 m²' },
      { label: 'Amenidades', value: 'Elevador, lobby privado y estacionamiento para médicos' },
      { label: 'Perfil ideal', value: 'Dirigido a profesionales de la salud o médicos inversionistas' },
    ],
    whatsappMessage:
      'Hola, me interesa recibir información sobre los Consultorios Médicos en Hemisferio Plaza.',
  },
  {
    key: 'oficinas',
    label: 'Oficinas',
    headline: 'Oficinas con vistas panorámicas y conectividad inmediata',
    summary:
      'Espacios versátiles en edificio en construcción para despachos y servicios especializados orientados a operación propia o renta.',
    metrics: [
      { label: 'Superficie', value: 'Unidades desde 20 m² con acabados' },
      { label: 'Infraestructura', value: 'Elevador, lobby privado y estacionamiento' },
      { label: 'Certeza', value: 'Régimen en condominio, escritura y administración de rentas' },
    ],
    whatsappMessage:
      'Hola, me interesa recibir información sobre las Oficinas en Hemisferio Plaza.',
  },
] as const;

const AVANCE_GALLERY = [
  {
    image: '/assets/aistudio/2_283401ae.webp',
    alt: 'Vista exterior de la estructura metálica de Hemisferio Plaza entre palmeras y vialidad',
    ratioClass: 'aspect-[4/3]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/20260704_101139_1__ff85b057.webp',
    alt: 'Perspectiva estructural ascendente de los niveles superiores entre arbolado',
    ratioClass: 'aspect-[3/4]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/WhatsApp_Image_2026-05-20_at_11.17.35_AM_e9454083.webp',
    alt: 'Vista exterior completa de los cuatro niveles estructurales y bombeo de concreto en Hemisferio Plaza',
    ratioClass: 'aspect-[4/3]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/20260520_103201_3307a540.webp',
    alt: 'Estructura metálica de doble altura y avance de muros interiores en obra',
    ratioClass: 'aspect-[3/4]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/20260211_103425_2338779f.webp',
    alt: 'Colado de losa estructural con bomba pluma y fachada en progreso',
    ratioClass: 'aspect-[4/3]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/5_a6903c70.webp',
    alt: 'Muros divisorios de block, columnas armadas y cubierta metálica interior en proceso',
    ratioClass: 'aspect-[4/3]',
    objectClass: 'object-center',
  },
  {
    image: '/assets/aistudio/20260612_113359_b99d8737.webp',
    alt: 'Equipo de obra trabajando en armado y colado de entrepiso superior',
    ratioClass: 'aspect-[3/4]',
    objectClass: 'object-[50%_22%]',
  },
  {
    image: '/assets/aistudio/20260520_102416_6b53806f.webp',
    alt: 'Levantamiento de muros divisorios de block y cubiertas metálicas interiores',
    ratioClass: 'aspect-[4/3]',
    objectClass: 'object-center',
  },
] as const;

export default function App() {
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [heroVideoUnavailable, setHeroVideoUnavailable] = useState(false);
  const [logoImageFailed, setLogoImageFailed] = useState(false);
  const [ubicacionImageFailed, setUbicacionImageFailed] = useState(false);
  const [consultorioLayoutFailed, setConsultorioLayoutFailed] = useState(false);
  const [g3LogoFailed, setG3LogoFailed] = useState(false);
  const [projectFailed, setProjectFailed] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [prevSpace, setPrevSpace] = useState<SpaceOptionKey>('general');
  const [selectedSpace, setSelectedSpace] = useState<SpaceOptionKey>('general');
  const [lastActiveSpace, setLastActiveSpace] = useState<SelectableSpaceKey>('locales');
  // Driven strictly by hovering directly on building zones inside the render
  const [hoveredRenderSpace, setHoveredRenderSpace] = useState<SelectableSpaceKey | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactInterest, setContactInterest] = useState('Locales comerciales');
  const [contactWebsite, setContactWebsite] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactEmailDelivered, setContactEmailDelivered] = useState(false);
  const [contactError, setContactError] = useState('');

  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const avanceScrollRef = useRef<HTMLDivElement>(null);
  const projectPreloadedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setHeroVideoUnavailable(true);
      return;
    }

    const videoEl = heroVideoRef.current;
    if (!videoEl) return;

    try {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setHeroVideoUnavailable(true);
        });
      }
    } catch {
      setHeroVideoUnavailable(true);
    }
  }, []);

  const preloadSecondaryProjectImages = () => {
    if (projectPreloadedRef.current) return;
    projectPreloadedRef.current = true;
    const urls = [
      PROJECT_IMAGES.locales,
      PROJECT_IMAGES.consultorios,
      PROJECT_IMAGES.oficinas,
      CONSULTORIO_LAYOUT_SRC,
      DETAIL_BANNERS.locales?.src,
      DETAIL_BANNERS.consultorios?.src,
    ].filter((url): url is string => Boolean(url));
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (idleWin.requestIdleCallback) {
      const idleId = idleWin.requestIdleCallback(preloadSecondaryProjectImages, { timeout: 1000 });
      return () => idleWin.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(preloadSecondaryProjectImages, 600);
    return () => window.clearTimeout(timer);
  }, []);

  const handleScrollAvance = (direction: 'left' | 'right') => {
    const container = avanceScrollRef.current;
    if (!container) return;
    const distance = Math.max(280, Math.round(container.clientWidth * 0.65));
    container.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const isDetailOpen = selectedSpace !== 'general';
  const activeDetail =
    SPACE_OPTIONS.find((item) => item.key === (isDetailOpen ? selectedSpace : lastActiveSpace)) ??
    SPACE_OPTIONS[0];
  const activeBanner = DETAIL_BANNERS[activeDetail.key];

  // On/off switch: clicking the active product returns cleanly to 'general'
  const handleSelectSpace = (key: SpaceOptionKey) => {
    const nextKey: SpaceOptionKey =
      key === selectedSpace && key !== 'general' ? 'general' : key;
    if (nextKey === selectedSpace) return;
    if (nextKey !== 'general') {
      setLastActiveSpace(nextKey);
    }
    setPrevSpace(selectedSpace);
    setSelectedSpace(nextKey);
  };

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (contactSubmitting) return;

    const trimmedName = contactName.trim();
    const digitsOnly = contactPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setContactError('Ingresa tu nombre para poder contactarte.');
      return;
    }
    if (digitsOnly.length < 10) {
      setContactError('Ingresa un número de teléfono o WhatsApp a 10 dígitos.');
      return;
    }

    setContactError('');
    setContactSubmitting(true);

    let delivered = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: trimmedName,
          phone: contactPhone.trim(),
          interest: contactInterest,
          website: contactWebsite,
        }),
      });

      if (response.ok) {
        const result = (await response.json()) as { ok?: boolean; sent?: boolean };
        delivered = Boolean(result.ok && result.sent);
      }
    } catch {
      delivered = false;
    } finally {
      window.clearTimeout(timeoutId);
      setContactSubmitting(false);
      setContactEmailDelivered(delivered);
      setContactSubmitted(true);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#f1efe9] text-zinc-900">
      {/* MENÚ LATERAL DESPLEGABLE PARA MÓVIL */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación móvil"
        >
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <aside className="relative ml-auto flex h-full w-[80%] max-w-[320px] flex-col justify-between bg-[#faf9f6] px-6 py-6 shadow-[-12px_0_36px_rgba(0,0,0,0.18)]">
            <div>
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                <a
                  href="#inicio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center"
                >
                  {!logoImageFailed ? (
                    <img
                      src={LOGO_IMAGE_SRC}
                      alt="Hemisferio Plaza"
                      referrerPolicy="no-referrer"
                      className="h-6 w-auto object-contain"
                    />
                  ) : (
                    <span className="font-display text-sm font-semibold tracking-[0.08em] text-zinc-900">
                      HEMISFERIO PLAZA
                    </span>
                  )}
                </a>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Cerrar menú"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-800 transition-colors hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Enlaces de navegación" className="mt-4 flex flex-col">
                <a
                  href="#inicio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between border-b border-zinc-200/75 font-display text-base font-semibold text-zinc-900"
                >
                  <span>Inicio</span>
                  <ArrowRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-between border-b border-zinc-200/75 font-display text-base font-semibold text-zinc-900"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  </a>
                ))}
              </nav>
            </div>

            <div className="flex flex-col gap-3 border-t border-zinc-200 pt-5">
              <a
                href={getWhatsAppUrl(
                  'Hola, me gustaría recibir información sobre Hemisferio Plaza.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white"
              >
                <span>Solicitar información</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2 text-xs font-medium text-zinc-800"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver ubicación en Maps</span>
              </a>
              <p className="pt-1 text-center text-[11px] text-zinc-500">
                G+3 Arquitectura Inteligente · Creamos comunidades.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* CONTENEDOR ARQUITECTÓNICO CENTRADO CON MÁRGENES LATERALES COHESIVOS EN ESCRITORIO */}
      <div className="mx-auto w-full max-w-[1360px] md:px-6 lg:px-10 md:py-5">
        <main className="flex flex-col md:gap-5">
          {/* SECCIÓN 1: HERO PRINCIPAL */}
          <section
            id="inicio"
            aria-label="Portada de Hemisferio Plaza"
            className="order-1 relative w-full overflow-hidden bg-[#faf9f6] md:rounded-[20px] md:shadow-[0_14px_42px_rgba(24,24,27,0.08)]"
          >
            {/* Compact mobile header con botón de menú lateral */}
            <header className="hero-enter flex items-center justify-between gap-4 px-5 py-3 md:hidden">
              <a
                href="#inicio"
                aria-label="Hemisferio Plaza — Inicio"
                className="inline-flex items-center whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
              >
                {!logoImageFailed ? (
                  <img
                    src={LOGO_IMAGE_SRC}
                    alt="Hemisferio Plaza"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoImageFailed(true)}
                    className="h-6 w-auto object-contain"
                  />
                ) : (
                  <span className="font-display text-sm font-semibold tracking-[0.08em] text-zinc-900">
                    HEMISFERIO PLAZA
                  </span>
                )}
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú de navegación"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {/* Render wrapper: video plays once on load/refresh and freezes cleanly on final frame */}
            <div className="relative w-full overflow-hidden bg-stone-200 md:aspect-[2730/1380]">
              <div className="relative w-full aspect-[2730/1340] md:aspect-[2730/1536] bg-gradient-to-b from-stone-200 via-stone-300 to-stone-400">
                {!heroImageFailed && (
                  <img
                    src={heroVideoUnavailable ? HERO_ENDFRAME_SRC : HERO_POSTER_SRC}
                    alt="Fachada arquitectónica y tótem central de Hemisferio Plaza en Culiacán"
                    fetchPriority="high"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="block h-full w-full object-cover object-top md:object-center select-none pointer-events-none"
                  />
                )}
                {!heroVideoUnavailable && (
                  <video
                    ref={heroVideoRef}
                    src={HERO_VIDEO_SRC}
                    poster={HERO_POSTER_SRC}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    aria-label="Vista animada inicial de Hemisferio Plaza"
                    onError={() => setHeroVideoUnavailable(true)}
                    className="absolute inset-0 z-[1] block h-full w-full object-cover object-top md:object-center select-none pointer-events-none"
                  />
                )}

                {/* Animated golden-hour sun glint & subtle global breeze on the right */}
                <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
                  <div className="hero-right-breeze absolute inset-y-0 right-0 w-[34%] bg-[radial-gradient(ellipse_75%_65%_at_92%_54%,rgba(255,226,164,0.34)_0%,rgba(245,185,113,0.14)_45%,transparent_80%)]" />
                  <div className="hero-sun-glint absolute left-[97.5%] top-[55.5%] h-32 w-32 md:h-68 md:w-68 rounded-full bg-[radial-gradient(circle,#ffffff_0%,rgba(255,236,178,0.85)_18%,rgba(245,185,113,0.42)_42%,rgba(245,185,113,0)_74%)]" />
                  <div className="hero-sun-rays absolute left-[97.5%] top-[55.5%] h-44 w-44 md:h-[24rem] md:w-[24rem] bg-[conic-gradient(from_185deg,transparent_0deg,rgba(255,250,224,0.82)_10deg,transparent_24deg,transparent_82deg,rgba(255,236,184,0.65)_92deg,transparent_106deg,transparent_215deg,rgba(255,246,214,0.75)_226deg,transparent_244deg)] blur-[1px] [mask-image:radial-gradient(circle,black_0%,transparent_72%)]" />
                  <div className="hero-sun-glint absolute left-[97.5%] top-[55.5%] h-[2px] md:h-[2.5px] w-36 md:w-80 bg-[linear-gradient(90deg,transparent_0%,rgba(255,248,220,0.95)_50%,transparent_100%)] blur-[0.5px]" />
                </div>

                {/* Soft warm breeze scrim on mobile matching desktop lightness */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-16 bg-gradient-to-t from-[#3a2d20]/34 via-[#3a2d20]/10 to-transparent md:hidden"
                  aria-hidden="true"
                />

                {/* Mobile-only full-width single-line pure white title */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2 pb-2.5 md:hidden">
                  <h1 className="font-display text-center text-[20.5px] min-[390px]:text-[22px] min-[414px]:text-[23.5px] sm:text-[29px] font-extrabold leading-none tracking-[-0.012em] text-white whitespace-nowrap drop-shadow-[0_2px_10px_rgba(40,30,20,0.48)]">
                    Tu espacio en Hemisferio Plaza.
                  </h1>
                </div>
              </div>

              {/* Desktop warm light-breeze atmospheric veils (replaces dark black gradients) */}
              <div
                className="pointer-events-none absolute inset-0 z-[3] hidden md:block bg-gradient-to-b from-[#faf6ed]/38 via-transparent to-[#3d2f22]/32"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 z-[3] hidden md:block bg-[radial-gradient(ellipse_62%_50%_at_76%_34%,rgba(255,244,220,0.20)_0%,rgba(245,185,113,0.08)_50%,transparent_80%)]"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 z-[3] hidden md:block bg-[radial-gradient(ellipse_52%_44%_at_18%_88%,rgba(58,45,32,0.34)_0%,rgba(58,45,32,0.10)_62%,transparent_100%)]"
                aria-hidden="true"
              />

              {/* Desktop/Tablet overlay */}
              <div className="hidden md:flex md:absolute md:inset-0 z-10 flex-col justify-between px-8 lg:px-10 py-6 lg:py-8">
                <header className="hero-enter flex items-center justify-between gap-8">
                  <a
                    href="#inicio"
                    aria-label="Hemisferio Plaza — Inicio"
                    className="inline-flex items-center whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
                  >
                    {!logoImageFailed ? (
                      <img
                        src={LOGO_IMAGE_SRC}
                        alt="Hemisferio Plaza"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setLogoImageFailed(true)}
                        className="h-7 lg:h-8 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-display text-sm lg:text-base font-semibold tracking-[0.08em] text-zinc-900">
                        HEMISFERIO PLAZA
                      </span>
                    )}
                  </a>

                  <nav
                    aria-label="Navegación principal"
                    className="flex items-center gap-6 lg:gap-8 xl:gap-10 text-[11px] lg:text-xs font-semibold uppercase tracking-[0.14em] text-zinc-900"
                  >
                    {NAV_LINKS.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        className="whitespace-nowrap shrink-0 py-1.5 underline-offset-4 decoration-zinc-900/70 transition-colors duration-200 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 rounded-sm"
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </header>

                <footer className="hero-enter hero-enter-delay-1 flex items-end justify-between gap-8">
                  <div className="max-w-md lg:max-w-lg">
                    <h1 className="font-display text-[38px] lg:text-[50px] xl:text-[58px] font-extrabold leading-[0.95] tracking-[-0.03em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
                      <span className="block">Tu espacio en</span>
                      <span className="block text-[#F5B971]">Hemisferio Plaza.</span>
                    </h1>

                    <div className="mt-5 lg:mt-6 flex flex-wrap items-center gap-3">
                      <a
                        href="#contacto"
                        className="group inline-flex min-h-[42px] lg:min-h-[44px] items-center gap-2.5 rounded-full bg-white px-5 lg:px-6 py-2 text-xs lg:text-sm font-bold text-zinc-900 shadow-sm whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F5B971] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                      >
                        <span>Solicita información</span>
                        <ArrowRight
                          className="h-4 w-4 stroke-[2.25] transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>

                      <a
                        href="#contacto"
                        className="font-display inline-flex min-h-[42px] lg:min-h-[44px] items-center justify-center rounded-full border border-white/75 bg-black/25 px-5 lg:px-6 py-2 text-xs lg:text-sm font-bold tracking-tight text-white backdrop-blur-md whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                      >
                        Plan de pagos a la medida
                      </a>
                    </div>
                  </div>

                  <div className="flex items-end gap-6 lg:gap-10 shrink-0 text-left pb-0.5 md:pr-6 lg:pr-10">
                    {HERO_HIGHLIGHTS.map((item) => (
                      <div key={item.label} className="drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                        <p className="font-display text-2xl lg:text-3xl xl:text-[38px] font-extrabold tracking-[-0.02em] tabular-nums text-white leading-none">
                          {item.value}
                        </p>
                        <p className="font-display mt-1.5 text-xs lg:text-[13px] font-bold tracking-wide text-white whitespace-nowrap">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </footer>
              </div>
            </div>

            {/* Compact mobile sub-hero CTAs: exact equal height & balanced 2-column grid */}
            <div className="grid grid-cols-2 gap-2.5 px-4 py-3.5 md:hidden">
              <a
                href="#contacto"
                className="group inline-flex h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-transparent bg-zinc-900 px-3 text-[12px] min-[390px]:text-[12.5px] font-bold text-white shadow-xs whitespace-nowrap transition-colors duration-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
              >
                <span>Solicita información</span>
                <ArrowRight
                  className="h-3.5 w-3.5 stroke-[2.25] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#contacto"
                className="font-display inline-flex h-[42px] w-full items-center justify-center rounded-full border border-zinc-300 bg-white px-3 text-[12px] min-[390px]:text-[12.5px] font-bold tabular-nums text-zinc-900 whitespace-nowrap transition-colors duration-200 hover:border-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
              >
                Desde $1,480,000
              </a>
            </div>
          </section>

          {/* SECCIÓN 2: PROYECTO (DESKTOP LOCKED + MÓVIL CON SEPARACIÓN Y BOTONES TRANSLÚCIDOS SIN BORDES) */}
          <section
            id="proyecto"
            aria-label="Opciones de inversión del proyecto"
            onMouseEnter={preloadSecondaryProjectImages}
            onTouchStart={preloadSecondaryProjectImages}
            className="order-3 md:order-2 mt-3 md:mt-0 w-full overflow-hidden bg-[#faf9f6] md:rounded-[20px] md:shadow-[0_14px_42px_rgba(24,24,27,0.08)]"
          >
            <div className="relative w-full overflow-hidden bg-stone-900 aspect-[16/9.1] md:aspect-[2177/780]">
              {!projectFailed ? (
                <div className="relative w-[148%] aspect-[2177/853] md:w-full md:h-auto">
                  {/* Previous active image solid underneath */}
                  <img
                    src={PROJECT_IMAGES[prevSpace]}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-cover object-top select-none"
                  />

                  {/* Newly selected image fades directly over previous image at z-20 */}
                  <img
                    key={selectedSpace}
                    src={PROJECT_IMAGES[selectedSpace]}
                    alt={PROJECT_IMAGE_ALT[selectedSpace]}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (selectedSpace === 'general') setProjectFailed(true);
                    }}
                    className="project-layer-enter pointer-events-none absolute inset-0 z-20 h-full w-full object-cover object-top select-none"
                  />

                  {/* Desktop organic feathered golden solar sheen & hit zones directly on the render */}
                  <svg
                    viewBox="0 0 2177 853"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 z-30 hidden h-full w-full md:block mix-blend-screen"
                    aria-label="Zonas interactivas del edificio"
                  >
                    <defs>
                      <filter id="organicSunWarmth" x="-25%" y="-25%" width="150%" height="150%">
                        <feGaussianBlur stdDeviation="32" />
                      </filter>
                      <linearGradient id="solarGoldGradient" x1="0%" y1="30%" x2="100%" y2="70%">
                        <stop offset="0%" stopColor="#FFF0C2" stopOpacity="0.22" />
                        <stop offset="55%" stopColor="#F5B971" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#F5B971" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>

                    {/* Subtle organic feathered solar warmth layer */}
                    {BUILDING_HOTSPOTS.map((zone) => {
                      const isHovered = hoveredRenderSpace === zone.key;
                      return (
                        <polygon
                          key={`glow-${zone.key}`}
                          points={zone.points}
                          fill="url(#solarGoldGradient)"
                          filter="url(#organicSunWarmth)"
                          className={`pointer-events-none transition-opacity duration-350 ease-out ${
                            isHovered ? 'opacity-85' : 'opacity-0'
                          }`}
                        />
                      );
                    })}

                    {/* Crisp invisible hit-testing zones matching each architectural level */}
                    {BUILDING_HOTSPOTS.map((zone) => (
                      <polygon
                        key={zone.key}
                        points={zone.points}
                        role="button"
                        tabIndex={0}
                        aria-label={zone.label}
                        onMouseEnter={() => setHoveredRenderSpace(zone.key)}
                        onMouseLeave={() =>
                          setHoveredRenderSpace((curr) => (curr === zone.key ? null : curr))
                        }
                        onClick={() => handleSelectSpace(zone.key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectSpace(zone.key);
                          }
                        }}
                        className="pointer-events-auto cursor-pointer outline-none"
                        fill="transparent"
                        stroke="none"
                      />
                    ))}
                  </svg>

                  {/* Sutil destello dorado de baja intensidad entre el árbol izquierdo y el edificio */}
                  <div className="pointer-events-none absolute inset-0 z-[25] hidden md:block overflow-hidden" aria-hidden="true">
                    <div className="hero-right-breeze absolute inset-y-0 left-0 w-[18%] bg-[radial-gradient(ellipse_70%_55%_at_4.4%_55.5%,rgba(255,226,164,0.14)_0%,rgba(245,185,113,0.05)_48%,transparent_80%)]" />
                    <div className="hero-sun-glint absolute left-[4.4%] top-[55.5%] h-24 w-24 lg:h-32 lg:w-32 rounded-full bg-[radial-gradient(circle,rgba(255,244,210,0.42)_0%,rgba(255,228,168,0.20)_28%,rgba(245,185,113,0.06)_55%,rgba(245,185,113,0)_76%)]" />
                    <div className="hero-sun-rays absolute left-[4.4%] top-[55.5%] h-28 w-28 lg:h-40 lg:w-40 opacity-45 bg-[conic-gradient(from_15deg,transparent_0deg,rgba(255,248,220,0.34)_12deg,transparent_28deg,transparent_95deg,rgba(255,236,184,0.24)_108deg,transparent_122deg,transparent_245deg,rgba(255,244,205,0.28)_258deg,transparent_276deg)] blur-[1.5px] [mask-image:radial-gradient(circle,black_0%,transparent_68%)]" />
                  </div>
                </div>
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-stone-300 to-stone-500" />
              )}

              {/* Sutil velo inferior en móvil para legibilidad sin oscurecer el render */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-14 bg-gradient-to-t from-zinc-950/34 via-zinc-950/10 to-transparent md:hidden"
                aria-hidden="true"
              />

              {/* Botón Vista general discreto y transparente en móvil */}
              {selectedSpace !== 'general' && (
                <button
                  type="button"
                  onClick={() => handleSelectSpace('general')}
                  className="md:hidden absolute top-2 right-2 z-40 inline-flex items-center gap-1 rounded-full bg-zinc-950/18 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur-[4px] transition-colors hover:bg-zinc-950/32 cursor-pointer"
                >
                  <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Vista general</span>
                </button>
              )}

              {/* Selector horizontal translúcido sin bordes sobre la parte inferior del render en móvil */}
              <div
                className="absolute inset-x-2.5 bottom-2.5 z-40 grid grid-cols-3 gap-1.5 md:hidden"
                role="group"
                aria-label="Opciones de inversión"
              >
                {SPACE_OPTIONS.map((option) => {
                  const isActive = selectedSpace === option.key;
                  return (
                    <button
                      key={`mobile-${option.key}`}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectSpace(option.key)}
                      className={`flex min-h-[36px] items-center justify-center rounded-xl px-1.5 py-1.5 text-center font-display text-[10.5px] min-[390px]:text-[11px] font-bold leading-tight tracking-[-0.01em] backdrop-blur-[4px] transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-zinc-950/46 text-[#F5B971] shadow-[0_4px_12px_rgba(0,0,0,0.16)]'
                          : 'bg-zinc-950/22 text-white/95 hover:bg-zinc-950/34'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              {/* Refined thin-glass architectural panel with lighter transparency on desktop */}
              <aside
                aria-label="Opciones de inversión"
                className="hidden md:flex absolute inset-y-0 right-0 z-40 w-[35%] lg:w-[34%] flex-col justify-between border-l border-white/12 bg-zinc-950/8 px-6 lg:px-8 py-6 lg:py-7 text-white backdrop-blur-[2.5px] shadow-[-3px_0_14px_rgba(0,0,0,0.08)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                    OPCIONES DE INVERSIÓN
                  </p>

                  {selectedSpace !== 'general' && (
                    <button
                      type="button"
                      onClick={() => handleSelectSpace('general')}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/95 underline-offset-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] hover:text-[#F5B971] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Vista general</span>
                    </button>
                  )}
                </div>

                <div
                  className="mt-4 flex flex-col flex-1 justify-center gap-3"
                  role="group"
                  aria-label="Productos de inversión"
                >
                  {SPACE_OPTIONS.map((option) => {
                    const isActive = selectedSpace === option.key;
                    const isRenderHighlighted = hoveredRenderSpace === option.key;

                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectSpace(option.key)}
                        className={`group relative flex flex-1 w-full items-center overflow-hidden rounded-xl border px-5 lg:px-6 text-left transition-all duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B971] cursor-pointer ${
                          isActive
                            ? 'border-[#F5B971]/80 bg-zinc-950/36 shadow-[0_6px_18px_rgba(0,0,0,0.18)]'
                            : isRenderHighlighted
                            ? 'border-white/70 bg-zinc-950/28 shadow-[0_4px_14px_rgba(0,0,0,0.14)]'
                            : 'border-white/15 bg-zinc-950/15 hover:border-white/40 hover:bg-zinc-950/26'
                        }`}
                      >
                        <span
                          className={`font-display text-[22px] lg:text-[26px] font-bold leading-[1.08] tracking-[-0.02em] transition-colors duration-200 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] ${
                            isActive
                              ? 'text-[#F5B971]'
                              : isRenderHighlighted
                              ? 'text-white'
                              : 'text-white/95 group-hover:text-white'
                          }`}
                        >
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>

            {/* Expandable compact bottom card: keeps inner content mounted during collapse for silky open/close */}
            <div
              aria-hidden={!isDetailOpen}
              inert={!isDetailOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isDetailOpen
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
              aria-live="polite"
            >
              <div className="overflow-hidden">
                <div className="border-t border-zinc-200 bg-white">
                  <div
                    className={`flex flex-col justify-between px-5 py-6 md:px-10 md:py-8 ${
                      activeBanner ? '' : 'md:min-h-[250px]'
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="max-w-3xl">
                        <h2 className="font-display text-lg sm:text-xl md:text-[26px] font-bold tracking-[-0.02em] text-zinc-900 leading-tight">
                          {activeDetail.headline}
                        </h2>
                        <p className="mt-2 text-[13px] md:text-[15px] font-normal leading-relaxed text-zinc-600">
                          {activeDetail.summary}
                        </p>
                      </div>

                      {/* Desktop CTA inline when no footer banner is shown (Oficinas) */}
                      {!activeBanner && (
                        <a
                          href="#contacto"
                          onClick={() => setContactInterest(SPACE_TO_INTEREST[activeDetail.key])}
                          className="hidden md:inline-flex group min-h-[44px] items-center gap-2.5 self-start lg:self-center rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
                        >
                          <span>Solicitar información</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-4 md:mt-6 md:grid-cols-3 md:gap-8 md:pt-5">
                      {activeDetail.metrics.map((metric) => (
                        <div key={metric.label}>
                          <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                            {metric.label}
                          </p>
                          <p className="mt-0.5 text-[13px] md:text-[15px] font-semibold text-zinc-900">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Architectural 20 m² Consultorio Showcase (full-bleed on mobile for readability, framed card on desktop) */}
                    {activeDetail.key === 'consultorios' && (
                      <div className="mt-5 md:mt-6 md:rounded-2xl md:border md:border-zinc-200 md:bg-[#faf9f6] md:p-6">
                        <div className="max-w-3xl">
                          <h3 className="font-display text-base sm:text-lg md:text-xl font-bold tracking-[-0.02em] text-zinc-900 leading-snug">
                            Ejemplo de un consultorio completo y funcional en una superficie de 20 m²
                          </h3>
                          <p className="mt-1.5 text-[12.5px] md:text-sm font-normal leading-relaxed text-zinc-600">
                            Una distribución bien modulada aprovecha cada metro, integrando recepción, consulta, exploración clínica y baño privado en un formato cómodo y de menor inversión inicial.
                          </p>
                        </div>

                        {!consultorioLayoutFailed && (
                          <div className="mt-3 -mx-5 sm:mx-0 md:mt-4 overflow-hidden md:rounded-xl md:border md:border-zinc-200/85 bg-white px-1 py-1.5 sm:p-3 md:p-4">
                            <div className="mx-auto w-full max-w-5xl aspect-[1400/677]">
                              <img
                                src={CONSULTORIO_LAYOUT_SRC}
                                alt="Plano arquitectónico e interiores ejemplo de un consultorio médico completo y funcional de 20 metros cuadrados con recepción, consulta, área de exploración y baño privado"
                                width={1400}
                                height={677}
                                loading="eager"
                                decoding="sync"
                                referrerPolicy="no-referrer"
                                onError={() => setConsultorioLayoutFailed(true)}
                                className="block h-full w-full object-contain select-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mobile CTA placed AFTER characteristics when no footer banner is shown */}
                    {!activeBanner && (
                      <div className="mt-5 flex items-center md:hidden">
                        <a
                          href="#contacto"
                          onClick={() => setContactInterest(SPACE_TO_INTEREST[activeDetail.key])}
                          className="group inline-flex min-h-[42px] items-center gap-2 rounded-full bg-zinc-900 px-5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
                        >
                          <span>Solicitar información</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Low-height ambient storefront footer banner with centered borderless liquid-glass CTA */}
                  {activeBanner && (
                    <div className="relative w-full h-[74px] sm:h-[88px] md:h-[124px] lg:h-[138px] overflow-hidden border-t border-zinc-200/80 bg-stone-900">
                      <img
                        src={activeBanner.src}
                        alt={activeBanner.alt}
                        width={2000}
                        height={540}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="block h-full w-full object-cover object-[50%_22%] blur-[1px] md:blur-[2px] scale-[1.015] md:scale-[1.025] select-none pointer-events-none"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-white/10"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-0 flex items-center justify-center px-4">
                        <a
                          href="#contacto"
                          onClick={() => setContactInterest(SPACE_TO_INTEREST[activeDetail.key])}
                          className="group inline-flex min-h-[36px] md:min-h-[50px] lg:min-h-[56px] items-center justify-center gap-2 md:gap-2.5 rounded-xl md:rounded-2xl bg-zinc-950/24 px-4 md:px-8 lg:px-10 py-1.5 md:py-3 font-display text-[11px] min-[390px]:text-xs md:text-[15px] lg:text-[17px] font-bold tracking-[-0.01em] tabular-nums text-white/95 backdrop-blur-[5px] shadow-[0_6px_18px_rgba(0,0,0,0.22)] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-950/38 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                        >
                          <span>
                            {activeDetail.key === 'consultorios'
                              ? 'Desde $1,480,000'
                              : 'Solicitar información'}
                          </span>
                          <ArrowRight
                            className="h-3.5 w-3.5 md:h-[18px] md:w-[18px] lg:h-5 lg:w-5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN 3: UBICACIÓN (EN MÓVIL VA DEBAJO DEL HERO Y ES COMPACTA; DESKTOP LOCKED) */}
          <section
            id="ubicacion"
            aria-label="Ubicación estratégica de Hemisferio Plaza"
            className="order-2 md:order-3 relative w-full overflow-hidden bg-[#171d20] text-white md:rounded-[20px] md:shadow-[0_14px_42px_rgba(24,24,27,0.08)]"
          >
            {!ubicacionImageFailed ? (
              <img
                src={UBICACION_IMAGE_SRC}
                alt="Vista aérea del entorno urbano y vialidad de Hemisferio Plaza en Culiacán"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setUbicacionImageFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[58%_58%] md:object-[100%_55%] select-none"
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-[#1e292d]" aria-hidden="true" />
            )}

            {/* Soft light veil on mobile (keeps aerial scene bright) + directional left scrim on desktop */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a2226]/56 via-[#1a2226]/14 via-45% to-transparent md:bg-gradient-to-r md:from-[#111619]/82 md:via-[#111619]/38 md:via-48% md:to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 flex min-h-[168px] flex-col justify-between px-4 py-3 md:justify-center md:h-[380px] lg:h-[420px] md:px-10 md:py-10">
              <p className="text-[9px] min-[390px]:text-[9.5px] font-normal tracking-normal text-zinc-900/80 md:hidden">
                Desarrollo Urbano Tres Ríos, Culiacán
              </p>

              <div className="w-full md:max-w-lg">
                <p className="hidden md:block text-xs font-medium uppercase tracking-[0.14em] text-[#F5B971] drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                  Desarrollo Urbano Tres Ríos, Culiacán
                </p>
                <h2 className="font-display mt-0.5 md:mt-2 text-[16px] min-[390px]:text-[17.5px] sm:text-3xl md:text-4xl lg:text-[42px] font-bold leading-[1.08] md:leading-[1.03] tracking-[-0.02em] md:tracking-[-0.03em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                  <span className="md:hidden">A un minuto del Hospital Ángeles</span>
                  <span className="hidden md:inline">
                    A un minuto del Hospital Ángeles y media cuadra de la USE.
                  </span>
                </h2>
                <p className="mt-1 md:mt-2.5 text-[10.5px] min-[390px]:text-[11px] md:text-base font-normal leading-[1.3] md:leading-relaxed text-white/95 md:text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
                  <span className="md:hidden font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]">
                    El corredor con mayor concentración de servicios médicos y profesionales de la ciudad.
                  </span>
                  <span className="hidden md:inline">
                    En el corredor con mayor concentración de servicios médicos y profesionales de la ciudad. Junto al nuevo malecón margen izquierdo.
                  </span>
                </p>

                <div className="mt-2 md:mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[28px] md:min-h-[42px] items-center gap-1 md:gap-2 rounded-full bg-zinc-950/20 px-2.5 md:px-5 py-1 md:py-2 text-[10px] md:text-sm font-medium text-white/95 backdrop-blur-[4px] hover:bg-zinc-950/32 md:bg-white md:text-zinc-900 md:backdrop-blur-none md:shadow-sm md:hover:bg-[#F5B971] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                  >
                    <MapPin className="h-3 w-3 md:h-4 md:w-4 text-white/90 md:text-zinc-900" aria-hidden="true" />
                    <span>Ver ubicación en Google Maps</span>
                    <ArrowRight
                      className="h-3 w-3 md:h-4 md:w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN 4: AVANCE DE OBRA (GALERÍA HORIZONTAL CON FOTOS REALES DE OBRA) */}
          <section
            id="avance"
            aria-label="Avance de obra en Hemisferio Plaza"
            className="order-4 w-full border-t border-zinc-200 md:border md:border-zinc-200/90 bg-[#faf9f6] md:rounded-[20px] md:shadow-[0_10px_30px_rgba(24,24,27,0.05)]"
          >
            <div className="px-5 py-8 md:px-10 md:py-10">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-1.5 sm:gap-3">
                  <h2 className="font-display text-[16px] min-[400px]:text-[19px] sm:text-3xl md:text-4xl font-bold tracking-[-0.02em] text-zinc-900 leading-none whitespace-nowrap">
                    Avance de obra
                  </h2>
                  <span className="text-zinc-300 select-none shrink-0" aria-hidden="true">
                    ·
                  </span>
                  <p className="text-[10.5px] min-[400px]:text-xs sm:text-sm md:text-base font-medium text-zinc-500 leading-none whitespace-nowrap">
                    Invierte conforme a calendario de obra
                  </p>
                </div>

                <div className="hidden md:flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleScrollAvance('left')}
                    aria-label="Desplazar galería a la izquierda"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-800 transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScrollAvance('right')}
                    aria-label="Desplazar galería a la derecha"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-800 transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={avanceScrollRef}
                className="mt-5 md:mt-6 flex gap-3 md:gap-4 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {AVANCE_GALLERY.map((item) => (
                  <figure
                    key={item.image}
                    className={`group relative h-[220px] sm:h-[260px] md:h-[310px] shrink-0 snap-start overflow-hidden rounded-xl md:rounded-2xl bg-stone-200 ${item.ratioClass}`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${item.objectClass} transition-transform duration-500 ease-out group-hover:scale-[1.03] select-none`}
                    />
                  </figure>
                ))}
              </div>
            </div>
          </section>

          {/* SECCIÓN 5: CONTACTO / INFORMES */}
          <section
            id="contacto"
            aria-label="Formulario breve de contacto"
            className="order-5 w-full border-t border-zinc-200 md:border md:border-zinc-200/90 bg-[#faf9f6] md:rounded-[20px] md:shadow-[0_10px_30px_rgba(24,24,27,0.05)]"
          >
            <div className="px-5 py-9 md:px-10 md:py-14">
              <div className="flex flex-col gap-6 md:gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="mx-auto max-w-lg text-center md:mx-0 md:text-left">
                  <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] text-zinc-900 leading-[1.08]">
                    Agenda una visita o solicita tu plan a la medida
                  </h2>
                  <p className="mt-2.5 text-sm md:text-base font-normal leading-relaxed text-zinc-600">
                    Déjanos tus datos y un asesor te contactará por WhatsApp o llamada con disponibilidad actualizada.
                  </p>
                </div>

                {contactSubmitted ? (
                  <div className="flex flex-1 max-w-2xl flex-col gap-4 rounded-2xl bg-white p-5 md:p-6 shadow-xs border border-zinc-200 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <div>
                        <p className="font-display text-base font-semibold text-zinc-900">
                          {contactEmailDelivered
                            ? `¡Solicitud recibida, ${contactName}!`
                            : `Datos listos, ${contactName}`}
                        </p>
                        <p className="mt-1 text-sm text-zinc-600">
                          {contactEmailDelivered
                            ? `Ya recibimos tu solicitud de ${contactInterest.toLowerCase()} al ${contactPhone}. Un asesor te contactará pronto, o si lo prefieres abre WhatsApp ahora:`
                            : `Envía tu solicitud directa por WhatsApp para recibir disponibilidad de ${contactInterest.toLowerCase()} al ${contactPhone}.`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <a
                        href={getWhatsAppUrl(
                          `Hola, soy ${contactName.trim()}. Mi teléfono es ${contactPhone.trim()} y me interesa recibir información sobre ${contactInterest} en Hemisferio Plaza.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#25D366] px-5 py-2 text-xs md:text-sm font-semibold text-white whitespace-nowrap shadow-xs transition-colors duration-200 hover:bg-[#1ebe5b]"
                      >
                        <span>{contactEmailDelivered ? 'Abrir WhatsApp' : 'Enviar por WhatsApp'}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          setContactSubmitted(false);
                          setContactEmailDelivered(false);
                          setContactName('');
                          setContactPhone('');
                        }}
                        className="text-xs font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Editar datos
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleContactSubmit}
                    noValidate
                    className="flex flex-1 max-w-3xl flex-col gap-3.5"
                  >
                    {/* Campo oculto anti-spam */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={contactWebsite}
                      onChange={(e) => setContactWebsite(e.target.value)}
                      className="hidden"
                    />

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                      <div>
                        <label htmlFor="contact-name" className="sr-only">
                          Nombre
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Tu nombre"
                          className="w-full min-h-[46px] md:min-h-[48px] rounded-xl border border-zinc-300 bg-white px-4 text-sm md:text-[15px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-phone" className="sr-only">
                          Teléfono o WhatsApp
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="Teléfono o WhatsApp (10 dígitos)"
                          className="w-full min-h-[46px] md:min-h-[48px] rounded-xl border border-zinc-300 bg-white px-4 text-sm md:text-[15px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-interest" className="sr-only">
                          Espacio de interés
                        </label>
                        <select
                          id="contact-interest"
                          value={contactInterest}
                          onChange={(e) => setContactInterest(e.target.value)}
                          className="w-full min-h-[46px] md:min-h-[48px] rounded-xl border border-zinc-300 bg-white px-4 text-sm md:text-[15px] text-zinc-900 focus:border-zinc-900 focus:outline-none"
                        >
                          <option value="Locales comerciales">Locales comerciales</option>
                          <option value="Consultorios">Consultorios médicos</option>
                          <option value="Oficinas">Oficinas</option>
                        </select>
                      </div>
                    </div>

                    {contactError && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {contactError}
                      </p>
                    )}

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                        <a
                          href={getWhatsAppUrl('Hola, me gustaría recibir información sobre Hemisferio Plaza.')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-zinc-300/90 bg-white px-3.5 py-2 text-zinc-900 shadow-2xs transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-zinc-700 transition-colors group-hover:text-zinc-950"
                          >
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.01c-.25.7-1.44 1.33-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.36-5.16-4.56-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.18.01.43-.07.68.52.25.6.85 2.08.93 2.23.08.15.13.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
                          </svg>
                          <div className="flex flex-col leading-none">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                              WhatsApp
                            </span>
                            <span className="font-display mt-0.5 text-sm font-bold tabular-nums text-zinc-900">
                              667 333 5363
                            </span>
                          </div>
                        </a>

                        <a
                          href={`tel:${CALL_PHONE_NUMBER}`}
                          className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-zinc-300/90 bg-white px-3.5 py-2 text-zinc-900 shadow-2xs transition-colors duration-200 hover:border-zinc-900 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                        >
                          <Phone
                            className="h-4 w-4 shrink-0 text-zinc-700 transition-colors group-hover:text-zinc-950"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col leading-none">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                              Llamada
                            </span>
                            <span className="font-display mt-0.5 text-sm font-bold tabular-nums text-zinc-900">
                              667 960 0600
                            </span>
                          </div>
                        </a>
                      </div>

                      <button
                        type="submit"
                        disabled={contactSubmitting}
                        className="group inline-flex min-h-[46px] md:min-h-[48px] items-center justify-center gap-2 rounded-full bg-zinc-900 px-7 py-2.5 text-sm md:text-[15px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 cursor-pointer"
                      >
                        <span>{contactSubmitting ? 'Enviando...' : 'Enviar datos'}</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* PIE DE PÁGINA CONCISO Y BIEN ESTRUCTURADO */}
          <footer className="order-6 relative w-full overflow-hidden bg-[#3c454c] text-white md:rounded-[20px] md:shadow-[0_14px_42px_rgba(24,24,27,0.12)]">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_92%_8%,rgba(245,185,113,0.14)_0%,rgba(245,185,113,0)_65%)]"
              aria-hidden="true"
            />

            <div className="relative z-10 px-5 py-8 md:px-10 md:py-12">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                <div className="lg:col-span-6">
                  <a
                    href={G3_WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visitar sitio web de G+3 Arquitectura Inteligente"
                    className="inline-flex items-center rounded-sm transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                  >
                    {!g3LogoFailed ? (
                      <img
                        src={G3_LOGO_SRC}
                        alt="G+3 Arquitectura Inteligente"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setG3LogoFailed(true)}
                        className="h-9 md:h-11 w-auto object-contain"
                      />
                    ) : (
                      <span className="font-display text-2xl font-bold tracking-tight text-white">
                        G+3 Arquitectura Inteligente
                      </span>
                    )}
                  </a>

                  <h2 className="font-display mt-4 text-2xl sm:text-3xl md:text-[34px] font-bold tracking-[-0.025em] text-white leading-[1.08]">
                    26 años creando comunidades
                  </h2>
                  <p className="mt-3 max-w-xl text-sm md:text-base font-normal leading-relaxed text-white/80">
                    Diseño, comercialización y construcción de comunidades inteligentes, con un enfoque financiero en función del cuidado del patrimonio de nuestros clientes.
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-px overflow-hidden rounded-xl border border-white/15 bg-white/15">
                    <div className="col-span-2 sm:col-span-2 bg-[#3c454c]/95 px-4 py-4 md:px-5 md:py-5">
                      <p className="font-display text-2xl md:text-[28px] font-bold tracking-[-0.02em] tabular-nums leading-none text-white">
                        30+
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-snug text-white/75">
                        Desarrollos
                      </p>
                    </div>

                    <div className="col-span-1 sm:col-span-2 bg-[#3c454c]/95 px-4 py-4 md:px-5 md:py-5">
                      <p className="font-display text-2xl md:text-[28px] font-bold tracking-[-0.02em] tabular-nums leading-none text-white">
                        600+
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-snug text-white/75">
                        Residencias personalizadas
                      </p>
                    </div>

                    <div className="col-span-1 sm:col-span-2 bg-[#3c454c]/95 px-4 py-4 md:px-5 md:py-5">
                      <p className="font-display text-2xl md:text-[28px] font-bold tracking-[-0.02em] tabular-nums leading-none text-white">
                        370+
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-snug text-white/75">
                        Locales comerciales
                      </p>
                    </div>

                    <div className="col-span-1 sm:col-span-3 bg-[#3c454c]/95 px-4 py-4 md:px-5 md:py-5">
                      <p className="font-display text-2xl md:text-[28px] font-bold tracking-[-0.02em] tabular-nums leading-none text-white">
                        95+
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-snug text-white/75">
                        Unidades de oficinas
                      </p>
                    </div>

                    <div className="col-span-1 sm:col-span-3 bg-[#3c454c]/95 px-4 py-4 md:px-5 md:py-5">
                      <p className="font-display text-2xl md:text-[28px] font-bold tracking-[-0.02em] tabular-nums leading-none text-white">
                        120+
                      </p>
                      <p className="mt-1.5 text-xs font-medium leading-snug text-white/75">
                        Condominios vacacionales
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-white/15 pt-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F5B971]">
                    Desarrollos
                  </span>
                  <div className="g3-marquee relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]">
                    <div className="g3-marquee-track items-center text-xs md:text-[13px] font-medium text-white/80">
                      <div className="flex shrink-0 items-center">
                        {G3_DEVELOPMENTS.map((project) => (
                          <span key={project} className="inline-flex items-center whitespace-nowrap">
                            <span>{project}</span>
                            <span className="mx-3 text-white/35" aria-hidden="true">
                              ·
                            </span>
                          </span>
                        ))}
                      </div>
                      <div className="g3-marquee-clone flex shrink-0 items-center" aria-hidden="true">
                        {G3_DEVELOPMENTS.map((project) => (
                          <span key={`clone-${project}`} className="inline-flex items-center whitespace-nowrap">
                            <span>{project}</span>
                            <span className="mx-3 text-white/35">·</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-4 border-t border-white/15 pt-5 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-4 md:gap-5">
                  <a
                    href={G3_WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-display inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-white/95 underline-offset-4 hover:text-[#F5B971] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B971]"
                  >
                    <span>gmas3.com.mx</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <span className="h-4 w-px bg-white/20" aria-hidden="true" />

                  <div className="flex items-center gap-2.5">
                    <a
                      href={G3_INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram de G+3 Arquitectura Inteligente"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-200 hover:bg-white hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B971]"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>

                    <a
                      href={G3_FACEBOOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook de G+3 Arquitectura Inteligente"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-200 hover:bg-white hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B971]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
                      </svg>
                    </a>

                    <a
                      href={G3_TIKTOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="TikTok de G+3 Arquitectura Inteligente"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-200 hover:bg-white hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B971]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-[11px] md:text-xs text-white/65 md:text-right">
                  <p>
                    © {new Date().getFullYear()} G+3 Arquitectura Inteligente · Hemisferio Plaza
                  </p>
                  <p className="text-white/55">
                    Las imágenes y renders son ilustrativos y pueden presentar variaciones durante el proceso constructivo.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* BOTÓN FLOTANTE DE WHATSAPP SOLO ICONO, MÁS GRANDE Y CON ANIMACIÓN CADA 5 SEGUNDOS (6673335363) */}
      <div className="fixed bottom-4 right-4 md:bottom-7 md:right-7 z-40">
        <span
          aria-hidden="true"
          className="whatsapp-ring-5s pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
        />
        <a
          href={getWhatsAppUrl(
            'Hola, me gustaría recibir más información sobre Hemisferio Plaza.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          title="WhatsApp · 667 333 5363"
          aria-label="Contactar por WhatsApp al 667 333 5363"
          className="whatsapp-btn-5s relative inline-flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_rgba(37,211,102,0.45)] ring-1 ring-white/40 transition-colors duration-200 hover:bg-[#1ebe5b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="h-7 w-7 md:h-8 md:w-8 shrink-0"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.01c-.25.7-1.44 1.33-2 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.36-5.16-4.56-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4 0 .58.01.18.01.43-.07.68.52.25.6.85 2.08.93 2.23.08.15.13.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
