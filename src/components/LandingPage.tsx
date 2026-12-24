import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, KeyRound, Laptop, Layers, ShieldCheck, Users } from 'lucide-react';
import { Language, NatureThemeId, Profile } from '../types/classroom';
import { NATURE_THEMES, getNatureTheme } from '../data/natureGallery';
import { t } from '../i18n/translations';
import { NatureImage } from './NatureImage';
import { ProfileEmblemIcon } from './ProfileEmblemIcon';

interface LandingPageProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  ambientTheme: NatureThemeId;
  onChangeTheme: (id: NatureThemeId) => void;
  profiles: Profile[];
  activeProfile: Profile | null;
  onSelectProfileAndEnter: (profileId: string) => void;
  onOpenWorkspace: () => void;
  onOpenProfileModal: () => void;
  onOpenJoinModal: () => void;
}

export function LandingPage({
  lang,
  onChangeLang,
  ambientTheme,
  onChangeTheme,
  profiles,
  activeProfile,
  onSelectProfileAndEnter,
  onOpenWorkspace,
  onOpenProfileModal,
  onOpenJoinModal,
}: LandingPageProps) {
  const activeNature = getNatureTheme(ambientTheme);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-slate-950 text-white">
      {/* Full-bleed Nature Photography Canvas with smooth crossfade */}
      <div className="fixed inset-0 z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeNature.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <NatureImage
              src={activeNature.image}
              alt={lang === 'ca' ? activeNature.titleCa : activeNature.titleEn}
              className="h-full w-full"
              scrimClass="from-slate-950/90 via-slate-950/60 to-slate-950/75"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-5 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {t(lang, 'brand')}
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-white/80"
        >
          <a
            href="#features"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t(lang, 'navFeatures')}
          </a>
          <a
            href="#nature"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t(lang, 'navNature')}
          </a>
          <a
            href="#sync"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t(lang, 'navSync')}
          </a>
          <a
            href="#profiles"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t(lang, 'navProfiles')}
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg transition-all duration-200 hover:bg-white/90 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
          >
            {t(lang, 'openWorkspace')}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-6 md:px-10 md:pt-12">
        {/* Utility Language + Active Scenery Row (outside header to respect 3-zone contract) */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-medium tracking-wide text-white/75">
            {t(lang, 'heroKicker')}
          </p>

          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => onChangeLang('ca')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'ca'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Català
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel flex flex-col justify-between rounded-3xl p-8 md:p-11 lg:col-span-7"
          >
            <div>
              <h1
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
                className="font-semibold leading-[1.08] tracking-tight text-white"
              >
                {t(lang, 'heroTitle')}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/82 md:text-lg">
                {t(lang, 'heroSubtitle')}
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-xl transition-transform duration-150 hover:bg-white/90 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t(lang, 'heroPrimaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenJoinModal}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>{t(lang, 'heroSecondaryCta')}</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Live Nature Gallery & Quick Profile Access */}
          <motion.div
            id="profiles"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel flex flex-col justify-between rounded-3xl p-7 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {t(lang, 'profileManagerTitle')}
                  </h2>
                  <p className="mt-1 text-xs text-white/70">
                    {lang === 'ca'
                      ? 'Tria un perfil local o crea’n un de nou'
                      : 'Choose a local profile or create a new one'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenProfileModal}
                  className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(lang, 'createNewProfile')}
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {profiles.length === 0 ? (
                  <div className="rounded-2xl border border-white/15 bg-white/6 p-5 text-center">
                    <p className="text-sm text-white/80">{t(lang, 'heroEmptyProfileHint')}</p>
                    <button
                      type="button"
                      onClick={onOpenProfileModal}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white/90 cursor-pointer"
                    >
                      <span>{t(lang, 'createProfileAction')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  profiles.slice(0, 3).map((profile) => {
                    const isActive = activeProfile?.id === profile.id;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => onSelectProfileAndEnter(profile.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-150 cursor-pointer ${
                          isActive
                            ? 'border-white/50 bg-white/20 shadow-md'
                            : 'border-white/12 bg-white/6 hover:border-white/30 hover:bg-white/12'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-950">
                            <ProfileEmblemIcon emblem={profile.emblem} className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-white">
                              {profile.name}
                            </div>
                            <div className="truncate text-xs text-white/70">
                              {profile.roleLabel} · {profile.handle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Ambient Nature Switcher Strip */}
            <div className="mt-6 border-t border-white/15 pt-5">
              <div className="mb-2.5 flex items-center justify-between text-xs text-white/75">
                <span>{t(lang, 'natureBackdropLabel')}</span>
                <span className="font-medium text-white">
                  {lang === 'ca' ? activeNature.titleCa : activeNature.titleEn}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {NATURE_THEMES.map((theme) => {
                  const selected = theme.id === ambientTheme;
                  const title = lang === 'ca' ? theme.titleCa : theme.titleEn;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onChangeTheme(theme.id)}
                      aria-label={title}
                      title={title}
                      className={`group relative aspect-video min-h-6 overflow-hidden rounded-lg border transition-transform duration-150 cursor-pointer ${
                        selected
                          ? 'scale-105 border-2 border-white ring-2 ring-white/40'
                          : 'border-white/25 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={theme.image}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </section>

        {/* Capabilities Bento Section */}
        <section id="features" className="mt-16">
          <div className="mb-8 max-w-2xl">
            <h2
              style={{ textWrap: 'balance' }}
              className="text-2xl font-semibold tracking-tight text-white md:text-3xl"
            >
              {t(lang, 'capabilitiesTitle')}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75 md:text-base">
              {t(lang, 'capabilitiesSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="glass-panel rounded-3xl p-7 md:col-span-7"
            >
              <Users className="mb-4 h-6 w-6 text-white" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">{t(lang, 'cap1Title')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{t(lang, 'cap1Desc')}</p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="glass-panel rounded-3xl p-7 md:col-span-5"
            >
              <Laptop className="mb-4 h-6 w-6 text-white" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">{t(lang, 'cap2Title')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{t(lang, 'cap2Desc')}</p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="glass-panel rounded-3xl p-7 md:col-span-5"
            >
              <ShieldCheck className="mb-4 h-6 w-6 text-white" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">{t(lang, 'cap3Title')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{t(lang, 'cap3Desc')}</p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="glass-panel rounded-3xl p-7 md:col-span-7"
            >
              <Layers className="mb-4 h-6 w-6 text-white" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-white">{t(lang, 'cap4Title')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{t(lang, 'cap4Desc')}</p>
            </motion.article>
          </div>
        </section>

        {/* Nature Gallery Section */}
        <section id="nature" className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                {lang === 'ca'
                  ? 'Sis escenaris naturals reals per a cada classe'
                  : 'Six real nature environments for every classroom'}
              </h2>
              <p className="mt-1.5 text-sm text-white/75">
                {lang === 'ca'
                  ? 'Fes clic a qualsevol paisatge per previsualitzar l’atmosfera glassmorphism en directe.'
                  : 'Click any landscape to preview the glassmorphism atmosphere live.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NATURE_THEMES.map((theme) => {
              const isSelected = theme.id === ambientTheme;
              const title = lang === 'ca' ? theme.titleCa : theme.titleEn;
              const loc = lang === 'ca' ? theme.locationCa : theme.locationEn;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onChangeTheme(theme.id)}
                  className={`group relative aspect-16/10 overflow-hidden rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-white ring-2 ring-white/50'
                      : 'border-white/20 hover:border-white/50'
                  }`}
                >
                  <NatureImage
                    src={theme.image}
                    alt={title}
                    className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                    scrimClass="from-slate-950/85 via-slate-950/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="text-sm font-semibold text-white">{title}</div>
                    <div className="text-xs text-white/75">{loc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Cross-Device Universal Sync Explainer */}
        <section id="sync" className="mt-16">
          <div className="glass-panel rounded-3xl p-8 md:p-10">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                {t(lang, 'syncSectionTitle')}
              </h2>
              <p className="mt-2 text-sm text-white/75">{t(lang, 'syncSectionSubtitle')}</p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="border-t border-white/15 pt-4">
                <h3 className="text-base font-semibold text-white">{t(lang, 'syncStep1Title')}</h3>
                <p className="mt-1.5 text-sm text-white/75">{t(lang, 'syncStep1Desc')}</p>
              </div>
              <div className="border-t border-white/15 pt-4">
                <h3 className="text-base font-semibold text-white">{t(lang, 'syncStep2Title')}</h3>
                <p className="mt-1.5 text-sm text-white/75">{t(lang, 'syncStep2Desc')}</p>
              </div>
              <div className="border-t border-white/15 pt-4">
                <h3 className="text-base font-semibold text-white">{t(lang, 'syncStep3Title')}</h3>
                <p className="mt-1.5 text-sm text-white/75">{t(lang, 'syncStep3Desc')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65">
          <span>{t(lang, 'footerNote')}</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t(lang, 'openWorkspace')}
            </button>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {t(lang, 'profilesBtn')}
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
