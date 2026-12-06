import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  HeartHandshake,
  Users,
  BookOpen,
  Rocket,
  StickyNote,
  PenTool,
  Palette,
  Sparkles,
  Link2,
  ShieldCheck,
} from 'lucide-react';
import { HuddleLogo } from '../components/HuddleLogo';
import { LandingBoardPreview } from '../components/LandingBoardPreview';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-huddle-cream text-huddle-dark flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-huddle-cream/95 border-b border-huddle-mint/70 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Huddle home">
            <HuddleLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-huddle-muted">
            <a href="#how-it-works" className="hover:text-huddle-forest transition-colors">
              How it works
            </a>
            <a href="#use-cases" className="hover:text-huddle-forest transition-colors">
              Who it&apos;s for
            </a>
            <a href="#features" className="hover:text-huddle-forest transition-colors">
              Features
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/join"
              className="px-3.5 py-2 rounded-xl text-sm font-bold text-huddle-forest hover:bg-huddle-mint/50 transition-colors"
            >
              Join a room
            </Link>
            <Link
              to="/create"
              className="px-4 py-2 rounded-xl text-sm font-bold bg-huddle-forest text-white hover:bg-huddle-secondary transition-colors inline-flex items-center gap-1.5"
            >
              Create a room
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-huddle-mint/60 text-huddle-forest text-xs font-bold tracking-wide mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Cozy collaborative canvas for up to 6 people
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-huddle-dark leading-[1.08]">
              Huddle
              <span className="block text-huddle-forest mt-1.5">
                Your space to make a mess.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-huddle-muted max-w-2xl mx-auto leading-relaxed">
              Sometimes you want to plan something. Sometimes you just want to doodle, leave a note,
              or create something together. Huddle gives you a little space to do all of that.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <Link
                to="/create"
                className="px-7 py-3.5 rounded-2xl bg-huddle-forest text-white font-bold text-base hover:bg-huddle-secondary transition-colors inline-flex items-center justify-center gap-2 shadow-soft"
              >
                Create a room
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/join"
                className="px-7 py-3.5 rounded-2xl bg-white border border-huddle-sage/60 text-huddle-forest font-bold text-base hover:bg-huddle-mint/30 transition-colors inline-flex items-center justify-center gap-2"
              >
                Join a room
              </Link>
            </div>
          </div>

          <div className="mt-12 sm:mt-14 max-w-5xl mx-auto">
            <LandingBoardPreview />
          </div>
        </section>

        {/* How Huddle Works */}
        <section id="how-it-works" className="bg-white border-y border-huddle-mint/60 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-huddle-secondary">
                How Huddle works
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-huddle-dark">
                Open a room in seconds. No logins required.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  icon: Sparkles,
                  title: 'Name your space & pick a vibe',
                  desc: 'Give your board a title, enter your display name, and choose Scrapbook, Minimal, Neon, or Doodle.',
                },
                {
                  step: '02',
                  icon: Link2,
                  title: 'Share an unguessable invite link',
                  desc: 'Invite up to 5 others (6 total). Guests jump straight in with a link or invitation code — zero signup friction.',
                },
                {
                  step: '03',
                  icon: ShieldCheck,
                  title: 'Sketch, stick & save automatically',
                  desc: 'Every stroke, sticky note, and photo syncs live across laptops, tablets, and phones — and stays saved.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="p-6 rounded-2xl bg-huddle-cream/70 border border-huddle-mint/70 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-10 h-10 rounded-xl bg-huddle-mint/70 text-huddle-forest flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-extrabold text-huddle-sage">{item.step}</span>
                      </div>
                      <h3 className="text-lg font-bold text-huddle-dark">{item.title}</h3>
                      <p className="mt-2 text-sm text-huddle-muted leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section id="use-cases" className="py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-huddle-secondary">
                Made for small circles
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-huddle-dark">
                Intimate by design — capped at 6 people.
              </h2>
              <p className="mt-2 text-sm sm:text-base text-huddle-muted">
                Big enterprise boards feel noisy. Huddle keeps every room personal, calm, and joyful.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: HeartHandshake,
                  title: 'Couples',
                  bg: 'bg-[#FCDCE4]/45',
                  desc: 'Date night bucket lists, apartment moodboards, grocery doodles, or little notes left across timezones.',
                },
                {
                  icon: Users,
                  title: 'Friends & Family',
                  bg: 'bg-[#FEF3B8]/55',
                  desc: 'Plan weekend road trips, sketch inside jokes, drop trip photos, and build shared wishlists.',
                },
                {
                  icon: BookOpen,
                  title: 'Students & Study Groups',
                  bg: 'bg-[#D7ECFA]/55',
                  desc: 'Map out exam concepts, diagram biology flows, and collect quick reminders before finals.',
                },
                {
                  icon: Rocket,
                  title: 'Small Teams & Creators',
                  bg: 'bg-[#D2E8D8]/65',
                  desc: 'Brainstorm product flows, wireframe quick ideas, and huddle around a warm visual space.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="p-6 rounded-2xl bg-white border border-huddle-mint/80 shadow-card flex flex-col"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl ${card.bg} text-huddle-forest flex items-center justify-center mb-4`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-huddle-dark">{card.title}</h3>
                    <p className="mt-2 text-sm text-huddle-muted leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="bg-white border-t border-huddle-mint/60 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-huddle-secondary">
                Crafted for expression
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-huddle-dark">
                Everything you need to doodle, plan, and pin.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-7 rounded-2xl bg-huddle-cream/70 border border-huddle-mint/70">
                <div className="w-10 h-10 rounded-xl bg-huddle-forest text-white flex items-center justify-center mb-4">
                  <StickyNote className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-huddle-dark">Tactile Sticky Notes</h3>
                <p className="mt-2 text-sm text-huddle-muted leading-relaxed">
                  Seven gentle paper hues, handwritten and clean fonts, natural rotation, and a
                  mobile-first quick-add sheet so writing on your phone feels effortless.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {['#FEF3B8', '#FCDCE4', '#D2E8D8', '#C3E1CD', '#E6DDF8', '#D7ECFA', '#FAF5E4'].map(
                    (hex) => (
                      <span
                        key={hex}
                        className="w-7 h-7 rounded-lg border border-black/10 shadow-sm"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ),
                  )}
                </div>
              </div>

              <div className="p-7 rounded-2xl bg-huddle-cream/70 border border-huddle-mint/70">
                <div className="w-10 h-10 rounded-xl bg-huddle-secondary text-white flex items-center justify-center mb-4">
                  <PenTool className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-huddle-dark">Fluid Drawing &amp; Shapes</h3>
                <p className="mt-2 text-sm text-huddle-muted leading-relaxed">
                  Freehand ink, eraser, rectangles, circles, arrows, lines, text blocks, and photo
                  uploads — with drag, resize, rotate, duplicate, zoom, pan, and undo/redo.
                </p>
              </div>

              <div className="p-7 rounded-2xl bg-huddle-cream/70 border border-huddle-mint/70">
                <div className="w-10 h-10 rounded-xl bg-huddle-forest text-white flex items-center justify-center mb-4">
                  <Palette className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-huddle-dark">
                  Shared Room Themes, Personal Comfort
                </h3>
                <p className="mt-2 text-sm text-huddle-muted leading-relaxed">
                  Switch the room between Scrapbook, Minimal, Neon, and Doodle for everyone — while
                  keeping your own dark UI, toolbar density, and text scale private to you.
                </p>
              </div>

              <div className="p-7 rounded-2xl bg-huddle-cream/70 border border-huddle-mint/70">
                <div className="w-10 h-10 rounded-xl bg-huddle-secondary text-white flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-huddle-dark">Live Cursors &amp; Safe Sync</h3>
                <p className="mt-2 text-sm text-huddle-muted leading-relaxed">
                  Ordered server-validated operations, object versioning, live participant avatars,
                  and snapshot reconnection mean your work never vanishes on refresh.
                </p>
              </div>
            </div>

            {/* Bottom CTA Banner */}
            <div className="mt-14 p-8 sm:p-10 rounded-2xl bg-huddle-forest text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-2xl font-extrabold">Ready to make a little mess?</h3>
                <p className="mt-1.5 text-huddle-mint text-sm sm:text-base">
                  Spin up a private Huddle board in under 10 seconds.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 w-full md:w-auto">
                <Link
                  to="/create"
                  className="flex-1 md:flex-none text-center px-6 py-3 rounded-xl bg-white text-huddle-forest font-bold hover:bg-huddle-cream transition-colors"
                >
                  Create a room
                </Link>
                <Link
                  to="/join"
                  className="flex-1 md:flex-none text-center px-6 py-3 rounded-xl border border-huddle-sage text-white font-bold hover:bg-huddle-secondary transition-colors"
                >
                  Join with code
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Simple Footer */}
      <footer className="bg-huddle-cream border-t border-huddle-mint/70 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <HuddleLogo size="sm" showTagline />
          <div className="flex items-center gap-6 text-xs font-semibold text-huddle-muted">
            <Link to="/create" className="hover:text-huddle-forest">
              Create room
            </Link>
            <Link to="/join" className="hover:text-huddle-forest">
              Join room
            </Link>
            <span>Max 6 participants per room</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
