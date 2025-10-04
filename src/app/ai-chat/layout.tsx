// src/app/ai-chat/layout.tsx
import AppHeader from '@/components/app-header';

export default function AIChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} BioSpace Explorer. All rights reserved.
      </footer>
    </div>
  );
}
