import { FolderKanban, BookMarked, FileText, Users } from 'lucide-react';

const features = [
  {
    icon: FolderKanban,
    title: 'Organize in vaults',
    description: 'Group research by project or topic.',
  },
  {
    icon: BookMarked,
    title: 'Manage sources',
    description: 'Keep references and citations in one place.',
  },
  {
    icon: FileText,
    title: 'Annotate files',
    description: 'Highlight and add notes as you read.',
  },
  {
    icon: Users,
    title: 'Collaborate',
    description: 'Share vaults and work with your team.',
  },
];

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="auth-theme flex flex-col md:flex-row min-h-screen relative bg-[#FDFBF7] overflow-hidden">
      {/* Didasko-style dotted background - full coverage */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'radial-gradient(circle at center, #E5E3E0 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Left - Branding & features */}
      <div className="flex-1 relative z-10 hidden md:flex flex-col justify-between p-8 lg:p-12">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFD966] border-2 border-[#121212] shadow-[4px_4px_0_0_#121212]">
            <span className="text-lg font-bold text-[#121212]">S</span>
          </div>
          <span className="font-bold text-xl text-[#121212] tracking-tight">SyncScript</span>
        </div>

        <div className="rounded-2xl border-2 border-[#121212] shadow-[6px_6px_0_0_#121212] bg-white p-6 max-w-md">
          <h2 className="text-lg font-bold text-[#121212] mb-4">Your research, organized</h2>
          <div className="space-y-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FFD966]/30 border border-[#121212]">
                  <Icon className="size-5 text-[#121212]" />
                </div>
                <div>
                  <p className="font-semibold text-[#121212] text-sm">{title}</p>
                  <p className="text-[#666666] text-sm">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-[#666666] max-w-sm leading-relaxed">
          Your collaborative research vault. Organize sources, annotate files, and work together seamlessly.
        </p>
      </div>

      {/* Right - Auth forms */}
      <div className="flex-1 relative z-10 flex items-center justify-center p-4 sm:p-8 md:p-12 min-h-screen">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </main>
  );
}
