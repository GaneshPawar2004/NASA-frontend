// src/app/knowledge-map/page.tsx
'use client';
import { useState, useEffect } from 'react';
import KnowledgeMap from '@/components/knowledge-map';
import type { Publication } from '@/lib/publication-type';
import type { Node } from 'reactflow';
import KnowledgeMapSidebar from '@/components/knowledge-map-sidebar';
import { ReactFlowProvider } from 'reactflow';
import { getPublications } from '@/lib/osdr';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';


export default function KnowledgeMapPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const pubs = await getPublications();
      setPublications(pubs);
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleNodeClick = (event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  };
  
  const handlePaneClick = () => {
    setSelectedNode(null);
  }
  
  const handleNodeSelectFromSidebar = (nodeId: string) => {
     const topicName = nodeId.replace('topic-', '').replace(/-/g, ' ');
     setSelectedNode({
        id: nodeId,
        data: { label: topicName, type: 'topic' },
        position: {x:0, y:0}
     });
  }
  
  const closeSidebar = () => setSelectedNode(null);

  const sidebarContent = selectedNode && (
    <KnowledgeMapSidebar 
        node={selectedNode} 
        publications={publications} 
        onNodeSelectById={handleNodeSelectFromSidebar}
      />
  );

  return (
    <>
      <div className="text-center py-4 md:py-8 shrink-0">
        <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
          Knowledge Map
        </h1>
        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl px-4">
          Visualize the connections between research topics, organisms, and
          publications.
        </p>
      </div>
      <div className="flex-1 relative min-h-0">
        {loading ? (
           <div className="absolute inset-0 flex items-center justify-center">
              <Skeleton className="h-full w-full" />
           </div>
        ) : (
          <ReactFlowProvider>
              <KnowledgeMap
              publications={publications}
              onNodeClick={handleNodeClick}
              onPaneClick={handlePaneClick}
              selectedNodeId={selectedNode?.id}
              />
          </ReactFlowProvider>
        )}

        {isMobile ? (
          <Sheet open={!!selectedNode} onOpenChange={(open) => !open && closeSidebar()}>
              <SheetContent side="right" className="w-[85vw] sm:max-w-md p-0">
                {sidebarContent}
              </SheetContent>
          </Sheet>
        ) : (
          selectedNode && (
            <aside className="w-96 hidden md:block border-l p-0 overflow-y-auto absolute right-0 top-0 h-full bg-card shadow-lg z-10">
               {sidebarContent}
            </aside>
          )
        )}
      </div>
    </>
  );
}
