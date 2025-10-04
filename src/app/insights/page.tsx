// src/app/insights/page.tsx
'use client';
import { useMemo, useState, useEffect } from 'react';
import type { Publication } from '@/lib/publication-type';
import TrendsSection from '@/components/insights/trends-section';
import GapsSection from '@/components/insights/gaps-section';
import ConsensusSection from '@/components/insights/consensus-section';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { handlePresentationExport } from '@/lib/export';
import { getPublications } from '@/lib/osdr';
import { Skeleton } from '@/components/ui/skeleton';

export default function InsightsPage() {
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

  const { trendsData, gapsData } = useMemo(() => {
    if (loading) return { trendsData: null, gapsData: null };

    const allTopics = [...new Set(publications.flatMap(p => p.topics))];
    const allOrganisms = [
      'Rodent Model',
    ];
    const allEnvironments = [
      'Microgravity',
      'Spaceflight',
    ];

    const pubsPerYear = publications.reduce((acc, p) => {
      acc[p.publicationYear] = (acc[p.publicationYear] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const topicCounts = publications.flatMap(p => p.topics).reduce((acc, topic) => {
      acc[topic] = (acc[topic] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const topTopics = Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    const trendsData = {
      publicationsByYear: Object.entries(pubsPerYear)
        .map(([year, count]) => ({ year: parseInt(year), count }))
        .sort((a, b) => a.year - b.year),
      topTopics: topTopics.map(([name, count]) => ({ name, count })),
    };

    const matrix: Record<string, number> = {};
    for (const p of publications) {
      for (const topic of p.topics) {
        if (!allTopics.includes(topic)) continue;
        const organisms = p.topics.filter(t => allOrganisms.includes(t));
        const environments = p.topics.filter(t => allEnvironments.includes(t));

        for (const org of organisms.length ? organisms : [null]) {
          for (const env of environments.length ? environments : [null]) {
            const key = `${topic}|${org}|${env}`;
            matrix[key] = (matrix[key] || 0) + 1;
          }
        }
      }
    }

    const gaps: { topic: string; organism: string | null; environment: string | null; count: number }[] = [];
    for (const topic of allTopics) {
       for (const organism of allOrganisms) {
         for (const environment of allEnvironments) {
            const key = `${topic}|${organism}|${environment}`;
            if (!matrix[key] || matrix[key] <= 1) {
                 gaps.push({ topic, organism, environment, count: matrix[key] || 0 });
            }
         }
       }
    }

    const gapsData = gaps.sort((a,b) => a.count - b.count).slice(0, 20);

    return { trendsData, gapsData };
  }, [publications, loading]);
  
  const onExport = () => {
    if (!trendsData || !gapsData) return;
    handlePresentationExport(trendsData, gapsData, publications.slice(0, 5));
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 lg:py-12">
      <div className="space-y-4 text-center mb-12">
        <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          Research Insights
        </h1>
        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
          Visualize trends, identify gaps, and discover consensus in NASA bioscience.
        </p>
         <Button onClick={onExport} disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            Generate Presentation PDF
        </Button>
      </div>

       <Tabs defaultValue="trends">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="gaps">Gaps</TabsTrigger>
          <TabsTrigger value="consensus">Consensus vs. Divergence</TabsTrigger>
        </TabsList>
        {loading ? (
           <div className="py-6">
              <Skeleton className="h-96 w-full"/>
           </div>
        ) : (
          <>
            <TabsContent value="trends" className="py-6">
              {trendsData && <TrendsSection data={trendsData} />}
            </TabsContent>
            <TabsContent value="gaps" className="py-6">
              {gapsData && <GapsSection data={gapsData} />}
            </TabsContent>
            <TabsContent value="consensus" className="py-6">
              <ConsensusSection allPublications={publications} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
