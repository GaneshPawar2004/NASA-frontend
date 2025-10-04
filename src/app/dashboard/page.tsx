// src/app/dashboard/page.tsx
'use client';
import { useState, useEffect } from 'react';
import PublicationList from '@/components/publication-list';
import DashboardSidebar from '@/components/dashboard-sidebar';
import type { Publication } from '@/lib/publication-type';
import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import { getPublications } from '@/lib/osdr';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedOrganisms, setSelectedOrganisms] = useState<string[]>([]);
  const [selectedEnvironments, setSelectedEnvironments] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const pubs = await getPublications();
      setPublications(pubs);
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleFilterChange = (
    filterType: 'topics' | 'organisms' | 'environments',
    value: string
  ) => {
    const setter = {
      topics: setSelectedTopics,
      organisms: setSelectedOrganisms,
      environments: setSelectedEnvironments,
    }[filterType];

    setter(prev =>
      prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]
    );
  };

  const filteredPublications = publications.filter(publication => {
    const hasTopic =
      selectedTopics.length === 0 ||
      publication.topics.some(topic => selectedTopics.includes(topic));
    const hasOrganism =
      selectedOrganisms.length === 0 ||
      publication.topics.some(topic => selectedOrganisms.includes(topic)); // Assuming organisms are in topics
    const hasEnvironment =
      selectedEnvironments.length === 0 ||
      publication.topics.some(topic => selectedEnvironments.includes(topic)); // Assuming environments are in topics
    return hasTopic && hasOrganism && hasEnvironment;
  });

  return (
    <>
      <Sidebar>
        <DashboardSidebar
          selectedTopics={selectedTopics}
          selectedOrganisms={selectedOrganisms}
          selectedEnvironments={selectedEnvironments}
          onFilterChange={handleFilterChange}
          allPublications={publications}
        />
      </Sidebar>
      <SidebarInset>
        <main className="flex-1 px-4 py-8 md:px-6 lg:py-12">
          <div className="flex justify-between items-center mb-8">
              <div>
                 <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                    Dashboard
                  </h2>
                   <p className="text-muted-foreground md:text-xl">
                      Filter and explore the research corpus.
                  </p>
              </div>
              <Badge variant="outline" className="text-lg">
                {loading ? 'Loading...' : `Publications Loaded: ${publications.length}`}
              </Badge>
          </div>
          {loading ? (
             <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(9)].map((_, i) => <Skeleton key={i} className="h-96" />)}
             </div>
          ) : (
            <PublicationList publications={filteredPublications} />
          )}
        </main>
      </SidebarInset>
    </>
  );
}
