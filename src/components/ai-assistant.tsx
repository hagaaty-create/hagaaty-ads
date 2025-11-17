'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { generateAd } from '@/app/actions';
import { Wand2, Sparkles, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';

interface AIAssistantProps {
  onApplySuggestion: (title: string, description: string) => void;
}

export default function AIAssistant({ onApplySuggestion }: AIAssistantProps) {
  const [keywords, setKeywords] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{ title: string; description: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setSuggestion(null);

    const result = await generateAd(keywords);

    if ('error' in result) {
      setError(result.error);
    } else {
      setSuggestion(result);
    }

    setIsLoading(false);
  };

  const handleApply = () => {
    if (suggestion) {
      onApplySuggestion(suggestion.title, suggestion.description);
      setSuggestion(null);
      setKeywords('');
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-dashed border-primary/50 p-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold font-headline">AI Ad Assistant</h3>
      </div>
      <p className="text-sm text-muted-foreground">
        Don't know where to start? Just type a few keywords (e.g., "red sofa, good condition") and let AI write the ad for you.
      </p>
      
      <div className="flex items-center space-x-2">
        <Input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="Enter keywords..."
          disabled={isLoading}
        />
        <Button onClick={handleGenerate} disabled={isLoading || !keywords.trim()}>
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Wand2 />
          )}
          <span className="ml-2 hidden sm:inline">Generate Ad</span>
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {suggestion && (
        <Card className="bg-card/50">
            <CardHeader>
                <CardTitle className="font-headline text-base">AI Suggestion</CardTitle>
            </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Title</p>
              <p className="font-semibold">{suggestion.title}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Description</p>
              <p className="text-sm">{suggestion.description}</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setSuggestion(null)}>Discard</Button>
            <Button onClick={handleApply}>Apply</Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
