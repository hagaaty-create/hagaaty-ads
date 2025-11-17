
'use server';

import { z } from 'zod';
import { getCategoryFromDescription, getTitleFromDescription, getSummaryFromDescription, generateAdFromKeywords, getConversationalResponse } from '@/lib/huggingface';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const adSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  category: z.string().min(1, 'Category is required'),
});

export type FormState = {
  message: string;
  errors?: {
    title?: string[];
    description?: string[];
    price?: string[];
    category?: string[];
  };
};

export async function createAd(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = adSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    price: formData.get('price'),
    category: formData.get('category'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Failed to create ad. Please check the errors below.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  // Here you would typically save the data to your PostgreSQL database
  console.log('New Ad Data:', validatedFields.data);
  
  // Simulate database insertion delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Invalidate cache and redirect
  revalidatePath('/');
  redirect('/');

  // This part is unreachable due to redirect, but good practice for non-redirect cases
  return { message: 'Successfully created ad!' };
}


export async function getCategorySuggestion(description: string): Promise<{ category: string, confidence: number } | { error: string }> {
  if (!description || description.length < 20) {
    return { error: 'Please provide a longer description for a better suggestion.' };
  }
  
  try {
    const result = await getCategoryFromDescription(description);
    return result;
  } catch (error) {
    console.error('AI categorization failed:', error);
    return { error: 'Could not get an AI suggestion at this time.' };
  }
}

export async function getAdTitleSuggestion(description: string): Promise<{ title: string } | { error: string }> {
    if (!description || description.length < 20) {
      return { error: 'Please provide a longer description for a better suggestion.' };
    }
    
    try {
      const result = await getTitleFromDescription(description);
      return result;
    } catch (error) {
      console.error('AI title generation failed:', error);
      return { error: 'Could not get an AI suggestion at this time.' };
    }
  }

export async function getAdSummarySuggestion(description: string): Promise<{ summary: string } | { error: string }> {
  if (!description || description.length < 20) {
    return { error: 'Please provide a longer description for a better suggestion.' };
  }
  
  try {
    const result = await getSummaryFromDescription(description);
    return result;
  } catch (error) {
    console.error('AI summarization failed:', error);
    return { error: 'Could not get an AI suggestion at this time.' };
  }
}

export async function generateAd(keywords: string): Promise<{ title: string; description: string; } | { error: string }> {
    if (!keywords || keywords.trim().length === 0) {
        return { error: 'Please provide some keywords to generate an ad.' };
    }

    try {
        const result = await generateAdFromKeywords(keywords);
        return result;
    } catch (error) {
        console.error('AI ad generation failed:', error);
        return { error: 'Could not generate an ad at this time.' };
    }
}


export async function talkToAssistant(
    message: string,
    history: { role: 'user' | 'assistant'; content: string }[]
  ): Promise<{ response: string } | { error: string }> {
    if (!message || message.trim().length === 0) {
      return { error: 'Please enter a message.' };
    }
  
    try {
      const result = await getConversationalResponse(message, history);
      return result;
    } catch (error) {
      console.error('AI chat failed:', error);
      return { error: 'The assistant could not respond at this time.' };
    }
  }
