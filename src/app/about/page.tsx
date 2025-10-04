// src/app/about/page.tsx
'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState } from 'react';
import { getPublications } from '@/lib/osdr';
import { Skeleton } from '@/components/ui/skeleton';

export default function AboutPage() {
  const [publicationCount, setPublicationCount] = useState(0);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const pubs = await getPublications();
      setPublicationCount(pubs.length);
      setLoading(false);
    }
    fetchData();
  }, []);

  const publicationFields = [
    { name: 'title', type: 'string', description: 'The title of the study.' },
    { name: 'link', type: 'string', description: 'A URL link to the publication.' },
    { name: 'authors', type: 'string[]', description: 'A list of author names.' },
    { name: 'publicationYear', type: 'number', description: 'The publication year.' },
    { name: 'summary', type: 'string', description: 'A brief summary of the study (the abstract).' },
    { name: 'fullText', type: 'string', description: 'The combined text of all sections for AI summarization.' },
    { name: 'topics', type: 'string[]', description: 'A list of assigned keywords from the paper.' },
    { name: 'introduction', type: 'string', description: 'The full text of the introduction.' },
    { name: 'methods', type: 'string', description: 'The full text of the methods section.' },
    { name: 'results', type: 'string', description: 'The full text of the results section.' },
    { name: 'conclusions', type: 'string', description: 'The full text of the conclusions section.' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 lg:py-12">
      <div className="space-y-4 text-center mb-12">
        <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          About BioSpace Explorer
        </h1>
        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
          An AI-powered knowledge engine for NASA bioscience research.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Data Source</CardTitle>
            <CardDescription>
                This application is powered by a local JSON dataset.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
                This application loads its data from a static JSON file located at <code className="font-mono text-primary bg-muted p-1 rounded-md">src/lib/publications.json</code>. This approach ensures consistent and fast performance for development and demonstration purposes.
            </p>
            <p>
                The data in this file is pre-processed and structured to align with the application's features, including the dashboard, knowledge map, and insights visualizations. To use your own data, you can simply replace the contents of this file with a JSON array of publication objects that match the specified schema.
            </p>
            <div className="flex items-center gap-4 rounded-lg border bg-muted p-4">
              <div className="flex-1">
                <p className="font-semibold">Corpus Coverage</p>
                <p className="text-sm text-muted-foreground">The number of datasets currently loaded from the JSON file.</p>
              </div>
              {loading ? <Skeleton className="h-10 w-24" /> : 
                <Badge variant="secondary" className="text-2xl font-bold">
                    {publicationCount}
                </Badge>
              }
            </div>
          </CardContent>
        </Card>
        
        <Card>
           <CardHeader>
            <CardTitle>Data Schema</CardTitle>
            <CardDescription>
                Fields for each publication record loaded from the JSON file.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-5 space-y-1 text-sm">
                {publicationFields.map(field => (
                    <li key={field.name}>
                        <code className="font-mono text-primary">{field.name}</code>
                        <span className="text-muted-foreground">: {field.type}</span>
                        <p className="text-xs text-muted-foreground pl-2">{field.description}</p>
                    </li>
                ))}
            </ul>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
