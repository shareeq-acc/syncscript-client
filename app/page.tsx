'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  BookMarked,
  ArrowRight,
  FolderKanban,
  FileText,
  Users,
  MessageSquare,
  Zap,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';

const features = [
  {
    icon: FolderKanban,
    title: 'Organize in vaults',
    description: 'Group research by project or topic. Keep papers, PDFs, and sources in one place.',
  },
  {
    icon: BookMarked,
    title: 'Manage sources',
    description: 'Store references, citations, and metadata. Link files and external URLs.',
  },
  {
    icon: FileText,
    title: 'Annotate & cite',
    description: 'Highlight, add notes, and generate citations as you read.',
  },
  {
    icon: Users,
    title: 'Collaborate',
    description: 'Share vaults with your team. Contributors and viewers, one workspace.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const handleGetStarted = () => {
    if (user) {
      router.push('/dashboard');
    } else {
      router.push('/login');
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{ backgroundColor: '#FDFBF7' }}
    >
      {/* Didasko-style dotted background */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at center, #E5E3E0 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Header */}
      <header className="relative z-10 border-b-2 border-[#121212] bg-[#FDFBF7]/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between max-w-6xl">
          <Link
            href="/"
            className="flex items-center gap-3 hover:opacity-90 transition-opacity"
          >
            <div
              className="flex size-10 items-center justify-center rounded-xl border-2 border-[#121212] shadow-[4px_4px_0_0_#121212]"
              style={{ backgroundColor: '#FFD966' }}
            >
              <span className="text-lg font-bold text-[#121212]">S</span>
            </div>
            <span className="font-bold text-xl text-[#121212] tracking-tight">
              SyncScript
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  className="text-[#121212] hover:bg-[#FFD966]/30 hover:text-[#121212] border-2 border-transparent hover:border-[#121212]"
                  asChild
                >
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <Button
                  onClick={() => router.push('/dashboard')}
                  className="bg-[#FFD966] text-[#121212] font-semibold border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:shadow-[2px_2px_0_0_#121212] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  Go to Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  className="text-[#121212] hover:bg-[#FFD966]/30 hover:text-[#121212] border-2 border-transparent hover:border-[#121212]"
                  asChild
                >
                  <Link href="/login">Login</Link>
                </Button>
                <Button
                  onClick={handleGetStarted}
                  className="bg-[#FFD966] text-[#121212] font-semibold border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:shadow-[2px_2px_0_0_#121212] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  Get Started
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-16 md:py-24">
        <div className="container max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#121212] bg-white px-4 py-1.5 mb-8 shadow-[3px_3px_0_0_#121212]">
            <Zap className="size-4 text-[#121212]" />
            <span className="text-sm font-medium text-[#121212]">
              Research, organized. Citations, simplified.
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-[#121212] mb-6 leading-tight">
            Organize your research,
            <br />
            <span
              className="inline-block mt-2 px-2 -skew-x-2 border-b-4 border-[#121212]"
              style={{ backgroundColor: '#FFD966' }}
            >
              amplify your insights
            </span>
          </h1>
          <p className="text-lg md:text-xl text-[#666666] mb-10 max-w-2xl mx-auto leading-relaxed">
            A powerful platform for managing sources, annotations, and citations.
            Collaborate with your team and keep all your references in one place.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="w-full sm:w-auto gap-2 bg-[#FFD966] text-[#121212] font-semibold border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:shadow-[2px_2px_0_0_#121212] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-base px-8 py-6"
            >
              Get Started Free
              <ArrowRight className="size-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto border-2 border-[#121212] text-[#121212] hover:bg-[#121212] hover:text-white font-medium text-base px-8 py-6"
              asChild
            >
              <a href="/login">Sign In</a>
            </Button>
          </div>
        </div>
      </main>

      {/* Benefits / Features Section */}
      <section className="relative z-10 px-4 py-16 md:py-24 border-t-2 border-[#121212] bg-white">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-[#121212] text-center mb-4">
            Everything you need to research better
          </h2>
          <p className="text-[#666666] text-center max-w-xl mx-auto mb-12">
            From organizing sources to tracking annotations, SyncScript simplifies your workflow.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border-2 border-[#121212] bg-[#FDFBF7] p-6 shadow-[6px_6px_0_0_#121212] hover:shadow-[4px_4px_0_0_#121212] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
              >
                <div
                  className="flex size-12 items-center justify-center rounded-xl border-2 border-[#121212] mb-4"
                  style={{ backgroundColor: '#FFD966' }}
                >
                  <Icon className="size-6 text-[#121212]" />
                </div>
                <h3 className="font-bold text-[#121212] text-lg mb-2">{title}</h3>
                <p className="text-sm text-[#666666] leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-4 py-16 md:py-20 border-t-2 border-[#121212]">
        <div className="container max-w-3xl mx-auto text-center">
          <div className="rounded-2xl border-2 border-[#121212] bg-[#FFD966] p-8 md:p-12 shadow-[8px_8px_0_0_#121212]">
            <h2 className="text-2xl md:text-3xl font-bold text-[#121212] mb-4">
              Ready to organize your research?
            </h2>
            <p className="text-[#121212]/80 mb-6">
              Start for free. No credit card required.
            </p>
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="gap-2 bg-[#121212] text-white font-semibold border-2 border-[#121212] shadow-[4px_4px_0_0_#121212] hover:bg-[#333] hover:shadow-[2px_2px_0_0_#121212] transition-all text-base px-8 py-6"
            >
              Get Started Free
              <ArrowRight className="size-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t-2 border-[#121212] py-6 bg-[#FDFBF7]">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="flex size-8 items-center justify-center rounded-lg border-2 border-[#121212]"
              style={{ backgroundColor: '#FFD966' }}
            >
              <span className="text-sm font-bold text-[#121212]">S</span>
            </div>
            <span className="font-semibold text-[#121212]">SyncScript</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#666666]">
            <a href="/login" className="hover:text-[#121212] font-medium transition-colors">
              Login
            </a>
            <a href="/register" className="hover:text-[#121212] font-medium transition-colors">
              Register
            </a>
          </div>
        </div>
        <div className="container mx-auto px-4 max-w-6xl mt-4 pt-4 border-t border-[#E5E3E0] text-center text-sm text-[#666666]">
          © {new Date().getFullYear()} SyncScript. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
