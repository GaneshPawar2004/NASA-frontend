// src/app/knowledge-map/layout.tsx
import AppHeader from '@/components/app-header';

export default function KnowledgeMapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex-1 flex flex-col min-h-0">
        {children}
      </main>
      <footer className="py-2 text-center text-xs text-muted-foreground shrink-0">
        © {new Date().getFullYear()} BioSpace Explorer. All rights reserved.
      </footer>
    </div>
  );
}
