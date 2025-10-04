// src/app/page.tsx
'use client';
import AppHeader from '@/components/app-header';
import PublicationList from '@/components/publication-list';
import type { Publication } from '@/lib/publication-type';
import { getPublications } from '@/lib/osdr';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const pubs = await getPublications();
      setPublications(pubs);
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex-1 py-8 md:py-12">
        {loading ? (
          <div className="space-y-8 container mx-auto px-4 md:px-6">
            <div className="space-y-4 text-center">
              <Skeleton className="h-12 w-1/2 mx-auto" />
              <Skeleton className="h-6 w-3/4 mx-auto" />
              <Skeleton className="h-16 w-full max-w-xl mx-auto rounded-full" />
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-96" />)}
            </div>
          </div>
        ) : (
          <div className="container mx-auto px-4 md:px-6">
            <PublicationList publications={publications} />
          </div>
        )}
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} BioSpace Explorer. All rights reserved.
      </footer>
    </div>
  );
}
