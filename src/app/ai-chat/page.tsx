// src/app/ai-chat/page.tsx
'use client';
import { useState, useTransition, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, User, BookText, Rocket } from 'lucide-react';
import { chatWithDataAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Publication } from '@/lib/publication-type';
import { getPublications } from '@/lib/osdr';
import { ScrollArea } from '@/components/ui/scroll-area';

type Message = {
    role: 'user' | 'assistant';
    content: string;
    sources?: Publication[];
};

export default function AIChatPage() {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [allPublications, setAllPublications] = useState<Publication[]>([]);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getPublications().then(setAllPublications);
    }, []);

    useEffect(() => {
        const scrollArea = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
        if (scrollArea) {
            scrollArea.scrollTo({
                top: scrollArea.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages, isPending]);

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: inputValue }];
        setMessages(newMessages);
        const question = inputValue;
        setInputValue('');

        startTransition(async () => {
            const result = await chatWithDataAction(question);
            
            if (result.error) {
                toast({
                    title: 'Error Getting Answer',
                    description: result.error,
                    variant: 'destructive',
                });
                setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I ran into an error. Please try again.' }]);
            } else if (result.result) {
                const sourceIds = result.result.sources || [];
                const sourcePublications = allPublications.filter(p => sourceIds.includes(p.id));
                setMessages(prev => [...prev, { role: 'assistant', content: result.result.answer, sources: sourcePublications }]);
            }
        });
    };

    return (
        <div className="container mx-auto px-4 py-8 md:px-6 lg:py-12 flex flex-col flex-1 overflow-hidden">
            <div className="space-y-4 text-center mb-8 shrink-0">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                AI Research Assistant
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                Ask questions about the NASA bioscience research corpus.
                </p>
            </div>
            
            <Card className="max-w-3xl mx-auto w-full flex flex-col flex-grow overflow-hidden">
                <CardContent className="p-4 md:p-6 flex flex-col flex-grow overflow-hidden">
                    <ScrollArea className="flex-grow" ref={scrollAreaRef}>
                        <div className="space-y-6 pr-4">
                            {messages.map((message, index) => (
                                <div key={index} className={`flex items-start gap-2 md:gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                    {message.role === 'assistant' && (
                                        <Avatar className="w-8 h-8 md:w-10 md:h-10">
                                            <AvatarFallback><Rocket className="h-4 w-4 md:h-5 md:w-5"/></AvatarFallback>
                                        </Avatar>
                                    )}
                                    <div className={`rounded-lg p-3 text-sm max-w-[85%] md:max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                        <p className="whitespace-pre-wrap">{message.content}</p>
                                        {message.sources && message.sources.length > 0 && (
                                            <div className="mt-4">
                                                <h4 className="font-semibold text-xs mb-2 flex items-center gap-2"><BookText className="h-4 w-4"/> Sources:</h4>
                                                <div className="space-y-2">
                                                    {message.sources.map(source => (
                                                        <Link href={`/dashboard?search=${encodeURIComponent(source.title)}`} key={source.id} legacyBehavior>
                                                            <a target="_blank" className="block p-2 border rounded-md text-xs bg-background hover:bg-accent transition-colors">
                                                                <p className="font-semibold truncate">{source.title}</p>
                                                            </a>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {message.role === 'user' && (
                                        <Avatar className="w-8 h-8 md:w-10 md:h-10">
                                            <AvatarFallback><User className="h-4 w-4 md:h-5 md:w-5" /></AvatarFallback>
                                        </Avatar>
                                    )}
                                </div>
                            ))}
                            {isPending && (
                                <div className="flex items-start gap-4">
                                    <Avatar className="w-8 h-8 md:w-10 md:h-10">
                                        <AvatarFallback><Rocket className="h-4 w-4 md:h-5 md:w-5"/></AvatarFallback>
                                    </Avatar>
                                    <div className="rounded-lg p-3 text-sm bg-muted flex items-center">
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Thinking...
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="mt-6 flex items-center gap-4 shrink-0">
                        <Input
                            placeholder="Ask about microgravity..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isPending}
                        />
                        <Button onClick={handleSendMessage} disabled={isPending || !inputValue.trim()}>
                            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
