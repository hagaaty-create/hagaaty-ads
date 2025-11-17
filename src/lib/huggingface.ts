
'use server';

import { HfInference } from '@huggingface/inference';

if (!process.env.HUGGINGFACE_API_KEY) {
  console.warn('HUGGINGFACE_API_KEY is not set in the environment variables. AI features may not work.');
}

const hf = process.env.HUGGINGFACE_API_KEY 
  ? new HfInference(process.env.HUGGINGFACE_API_KEY)
  : null;

const AD_CATEGORIES = [
  "Furniture",
  "Vehicles",
  "Collectibles",
  "Electronics",
  "Fashion",
  "Musical Instruments",
  "Home Appliances"
];

async function runInference(task: (hf: HfInference) => Promise<any>, fallback: any) {
  if (!hf) {
    console.error('Hugging Face client is not initialized. Check HUGGINGFACE_API_KEY.');
    return fallback;
  }
  try {
    return await task(hf);
  } catch (error) {
    console.error('Hugging Face API error:', error);
    return fallback;
  }
}

/**
 * Categorizes an ad description using a zero-shot classification model.
 * @param description The ad description.
 * @returns The category and confidence score.
 */
export async function getCategoryFromDescription(description: string): Promise<{ category: string; confidence: number } | { error: string }> {
    const result = await runInference(
        (hf) => hf.zeroShotClassification({
            model: 'facebook/bart-large-mnli',
            inputs: description,
            parameters: { candidate_labels: AD_CATEGORIES },
        }),
        null
    );

    if (result && result.length > 0) {
        const topPrediction = result[0];
        return {
        category: topPrediction.label,
        confidence: topPrediction.score,
        };
    }

    return { error: 'Could not get an AI suggestion at this time.' };
}


/**
 * Generates an ad title from a description using a text generation model.
 * @param description The ad description.
 * @returns The generated title.
 */
export async function getTitleFromDescription(description: string): Promise<{ title: string } | { error: string }> {
  const prompt = `Generate a short, engaging, and SEO-friendly title for a classified ad with the following description:\n\nDescription: "${description}"\n\nTitle:`;
  
  const result = await runInference(
      (hf) => hf.textGeneration({
          model: 'mistralai/Mistral-7B-Instruct-v0.2',
          inputs: prompt,
          parameters: { max_new_tokens: 15, return_full_text: false, temperature: 0.7 },
      }),
      null
  );

  if (result && result.generated_text) {
      let title = result.generated_text.replace(/"/g, '').split('\n')[0].trim();
      if (title.endsWith('.') || title.endsWith(',')) {
        title = title.slice(0, -1);
      }
      return { title };
  }
  
  return { error: 'Could not get an AI suggestion at this time.' };
}

/**
 * Summarizes an ad description using a summarization model.
 * @param description The ad description.
 * @returns The summarized text.
 */
export async function getSummaryFromDescription(description: string): Promise<{ summary: string } | { error: string }> {
    const result = await runInference(
        (hf) => hf.summarization({
            model: 'facebook/bart-large-cnn',
            inputs: description,
            parameters: { max_length: 50, min_length: 20 },
        }),
        null
    );

    if (result && result.summary_text) {
        return { summary: result.summary_text };
    }
  
    return { error: 'Could not get an AI suggestion at this time.' };
}

/**
 * Generates an ad title and description from keywords.
 * @param keywords The keywords for the ad.
 * @returns The generated title and description.
 */
export async function generateAdFromKeywords(keywords: string): Promise<{ title: string, description: string } | { error: string }> {
    const titlePrompt = `Generate a short, engaging, and SEO-friendly title for a classified ad about: "${keywords}". Title:`;
    
    const titleResult = await runInference(
        (hf) => hf.textGeneration({
            model: 'mistralai/Mistral-7B-Instruct-v0.2',
            inputs: titlePrompt,
            parameters: { max_new_tokens: 15, return_full_text: false, temperature: 0.7 },
        }),
        null
    );

    let title = 'Suggested Title';
    if (titleResult && titleResult.generated_text) {
        let generated_title = titleResult.generated_text.replace(/"/g, '').split('\n')[0].trim();
        if (generated_title.endsWith('.') || generated_title.endsWith(',')) {
            generated_title = generated_title.slice(0, -1);
        }
        title = generated_title;
    } else {
        return { error: 'Could not generate an ad at this time.' };
    }

    const descriptionPrompt = `Write a compelling and detailed classified ad description based on these keywords: "${keywords}". The ad should highlight the key features and benefits. Description:`;
    
    const descriptionResult = await runInference(
        (hf) => hf.textGeneration({
            model: 'mistralai/Mistral-7B-Instruct-v0.2',
            inputs: descriptionPrompt,
            parameters: { max_new_tokens: 100, return_full_text: false, temperature: 0.8 },
        }),
        null
    );

    if (descriptionResult && descriptionResult.generated_text) {
        return { title, description: descriptionResult.generated_text.trim() };
    }

    return { error: 'Could not generate an ad at this time.' };
}


/**
 * Gets a conversational response from a model.
 * @param message The user's message.
 * @param history The past conversation history.
 * @returns The bot's response.
 */
export async function getConversationalResponse(
    message: string,
    history: { role: 'user' | 'assistant'; content: string }[]
  ): Promise<{ response: string } | { error: string }> {

    const result = await runInference(
        (hf) => hf.chatCompletion({
            model: 'mistralai/Mistral-7B-Instruct-v0.2',
            messages: [
                { role: 'system', content: 'You are a helpful AI assistant for the Hagaaty Ads website. Answer questions about the website and help users create ads.' },
                ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content })),
                { role: 'user', content: message }
              ],
            max_tokens: 150,
            temperature: 0.7,
        }),
        null
    );

    if (result && result.choices[0].message.content) {
        return { response: result.choices[0].message.content };
    }
  
    return { error: 'The assistant could not respond at this time.' };
}
