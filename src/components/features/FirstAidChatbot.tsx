"use client";

import { useState, useRef, useEffect } from 'react';
import { getFirstAidGuidance } from '@/ai/flows/first-aid-chatbot';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { User, Bot, Send, TriangleAlert, Info } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from '../ui/skeleton';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  role: 'user' | 'assistant' | 'disclaimer';
  content: string | string[];
};

export function FirstAidChatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await getFirstAidGuidance({ healthConcern: input });
      if (result.emergencyDisclaimerNeeded && result.emergencyDisclaimer) {
        const disclaimerMessage: Message = { id: crypto.randomUUID(), role: 'disclaimer', content: result.emergencyDisclaimer };
        setMessages(prev => [...prev, disclaimerMessage]);
      }
      const assistantMessage: Message = { id: crypto.randomUUID(), role: 'assistant', content: result.guidanceSteps };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = { id: crypto.randomUUID(), role: 'disclaimer', content: "Sorry, I couldn't process that. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Card className="w-full h-[70vh] flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">First-Aid Chatbot</CardTitle>
        <CardDescription>Get instant AI-powered first-aid guidance. This is not a substitute for professional medical advice.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.map(m => (
              <div key={m.id} className={cn("flex items-start gap-3", m.role === 'user' ? 'justify-end' : 'justify-start')}>
                {m.role !== 'user' && (
                  <Avatar className="bg-primary/20 text-primary">
                    <AvatarFallback><Bot /></AvatarFallback>
                  </Avatar>
                )}
                <div className={cn("max-w-md rounded-lg p-3", m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                  {m.role === 'assistant' && Array.isArray(m.content) ? (
                    <div className="space-y-2">
                       <p className="font-bold flex items-center"><Info className="mr-2 h-4 w-4"/>Here are the steps:</p>
                       <ul className="list-decimal list-inside space-y-1">
                          {m.content.map((step, index) => <li key={index}>{step}</li>)}
                       </ul>
                    </div>
                  ) : m.role === 'disclaimer' ? (
                     <Alert variant="destructive">
                       <TriangleAlert className="h-4 w-4" />
                       <AlertTitle>Emergency Warning</AlertTitle>
                       <AlertDescription>{m.content}</AlertDescription>
                     </Alert>
                  ) : (
                    <p>{m.content}</p>
                  )}
                </div>
                {m.role === 'user' && (
                  <Avatar className="bg-accent/20 text-accent-foreground">
                    <AvatarFallback><User /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                 <Avatar className="bg-primary/20 text-primary"><AvatarFallback><Bot /></AvatarFallback></Avatar>
                 <div className="max-w-md rounded-lg p-3 bg-muted space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-40" />
                 </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-4 border-t">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe the health concern, e.g., 'deep cut on finger'..."
            disabled={isLoading}
            className="flex-1 text-base"
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
