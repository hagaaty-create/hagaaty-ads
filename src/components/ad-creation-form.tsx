'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createAd, getCategorySuggestion, getAdTitleSuggestion, getAdSummarySuggestion } from '@/app/actions';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Rocket, Wand2, Terminal, TextQuote } from 'lucide-react';
import AIAssistant from './ai-assistant';


const adFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  category: z.string().min(1, 'Category is required'),
});

type AdFormValues = z.infer<typeof adFormSchema>;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Posting Ad...' : 'Post Your Ad'}
    </Button>
  );
}

export default function AdCreationForm() {
  const initialState = { message: '', errors: {} };
  const [formState, dispatch] = useFormState(createAd, initialState);
  const [aiCategorySuggestion, setAiCategorySuggestion] = useState('');
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);
  const [aiTitleSuggestion, setAiTitleSuggestion] = useState('');
  const [isSuggestingTitle, setIsSuggestingTitle] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);


  const form = useForm<AdFormValues>({
    resolver: zodResolver(adFormSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      category: '',
    },
    // To display server-side errors
    errors: formState.errors,
  });

  const handleCategorySuggestion = async () => {
    setIsSuggestingCategory(true);
    setAiCategorySuggestion('');
    const description = form.getValues('description');
    const result = await getCategorySuggestion(description);
    if ('category' in result) {
      form.setValue('category', result.category);
      setAiCategorySuggestion(`Suggested: ${result.category} (Confidence: ${Math.round(result.confidence * 100)}%)`);
    } else {
      setAiCategorySuggestion(result.error);
    }
    setIsSuggestingCategory(false);
  };
  
  const handleTitleSuggestion = async () => {
    setIsSuggestingTitle(true);
    setAiTitleSuggestion('');
    const description = form.getValues('description');
    const result = await getAdTitleSuggestion(description);
    if ('title' in result) {
      form.setValue('title', result.title);
      setAiTitleSuggestion(`Suggested: ${result.title}`);
    } else {
      setAiTitleSuggestion(result.error);
    }
    setIsSuggestingTitle(false);
  };

  const handleSummarySuggestion = async () => {
    setIsSummarizing(true);
    const description = form.getValues('description');
    const result = await getAdSummarySuggestion(description);
    if ('summary' in result) {
      form.setValue('description', result.summary);
    } else {
      // You could show an error to the user here
      console.error(result.error);
    }
    setIsSummarizing(false);
  };

  const handleApplySuggestion = (title: string, description: string) => {
    form.setValue('title', title);
    form.setValue('description', description);
  };


  return (
    <Card>
      <Form {...form}>
        <form action={dispatch}>
          <CardContent className="space-y-6 pt-6">
            <AIAssistant onApplySuggestion={handleApplySuggestion} />

            {formState.message && !formState.errors && (
                <Alert>
                  <Rocket className="h-4 w-4" />
                  <AlertTitle>Success!</AlertTitle>
                  <AlertDescription>{formState.message}</AlertDescription>
                </Alert>
            )}
            {formState.message && formState.errors && (
                <Alert variant="destructive">
                  <Terminal className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{formState.message}</AlertDescription>
                </Alert>
            )}

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ad Title</FormLabel>
                  <div className="flex items-center space-x-2">
                    <FormControl>
                      <Input placeholder="e.g., 'Vintage Leather Sofa'" {...field} />
                    </FormControl>
                    <Button type="button" variant="outline" size="icon" onClick={handleTitleSuggestion} disabled={isSuggestingTitle || form.watch('description').length < 20} aria-label="Suggest Title with AI">
                        <Wand2 className={`h-4 w-4 ${isSuggestingTitle ? 'animate-pulse' : ''}`} />
                    </Button>
                  </div>
                  <FormDescription>{aiTitleSuggestion}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                    <div className="flex items-center justify-between">
                        <FormLabel>Description</FormLabel>
                        <Button type="button" variant="ghost" size="sm" onClick={handleSummarySuggestion} disabled={isSummarizing || form.watch('description').length < 50} className="text-xs -mr-2 -my-1">
                            <TextQuote className={`mr-2 h-3 w-3 ${isSummarizing ? 'animate-pulse' : ''}`} />
                            Summarize
                        </Button>
                    </div>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your item in detail..."
                      className="resize-none"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Provide a detailed description to get better AI suggestions for title and category. Or write a long description and have AI summarize it for you.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Price (USD)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />

                <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Category</FormLabel>
                        <div className="flex items-center space-x-2">
                        <FormControl>
                            <Input placeholder="e.g., 'Furniture'" {...field} />
                        </FormControl>
                        <Button type="button" variant="outline" size="icon" onClick={handleCategorySuggestion} disabled={isSuggestingCategory || form.watch('description').length < 20} aria-label="Suggest Category with AI">
                            <Wand2 className={`h-4 w-4 ${isSuggestingCategory ? 'animate-pulse' : ''}`} />
                        </Button>
                        </div>
                        <FormDescription>{aiCategorySuggestion}</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
                />
            </div>
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
