
'use server';

import { HfInference } from '@huggingface/inference';

if (!process.env.HUGGINGFACE_API_KEY) {
  throw new Error('HUGGINGFACE_API_KEY is not set in the environment variables.');
}

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

const AD_CATEGORIES = [
  "Furniture",
  "Vehicles",
  "Collectibles",
  "Electronics",
  "Fashion",
  "Musical Instruments",
  "Home Appliances"
];

/**
 * Categorizes an ad description using a zero-shot classification model.
 * @param description The ad description.
 * @returns The category and confidence score.
 */
export async function getCategoryFromDescription(description: string): Promise<{ category: string; confidence: number }> {
  const response = await hf.zeroShotClassification({
    model: 'facebook/bart-large-mnli',
    inputs: description,
    parameters: {
      candidate_labels: AD_CATEGORIES,
    },
  });

  if (response && response.length > 0) {
    // The first label in the response is the one with the highest score
    const topPrediction = response[0];
    return {
      category: topPrediction.label,
      confidence: topPrediction.score,
    };
  }

  throw new Error('Failed to get category from Hugging Face');
}


/**
 * Generates an ad title from a description using a text generation model.
 * @param description The ad description.
 * @returns The generated title.
 */
export async function getTitleFromDescription(description: string): Promise<{ title: string }> {
  const prompt = `Generate a short, engaging, and SEO-friendly title for a classified ad with the following description:\n\nDescription: "${description}"\n\nTitle:`;

  const response = await hf.textGeneration({
    model: 'mistralai/Mistral-7B-Instruct-v0.2',
    inputs: prompt,
    parameters: {
      max_new_tokens: 15,
      temperature: 0.7,
      top_p: 0.95,
      repetition_penalty: 1.2,
      return_full_text: false,
    },
  });

  const generatedText = response.generated_text.trim();
  
  // Clean up the generated title - remove quotes and any trailing text.
  let title = generatedText.replace(/"/g, '').split('\n')[0].trim();

  // Remove trailing punctuation if it's not part of the sentence.
  if (title.endsWith('.') || title.endsWith(',')) {
    title = title.slice(0, -1);
  }

  return { title };
}

/**
 * Summarizes an ad description using a summarization model.
 * @param description The ad description.
 * @returns The summarized text.
 */
export async function getSummaryFromDescription(description: string): Promise<{ summary: string }> {
    const response = await hf.summarization({
      model: 'facebook/bart-large-cnn',
      inputs: description,
      parameters: {
        max_length: 50,
        min_length: 20,
      }
    });
  
    return { summary: response.summary_text };
  }

/**
 * Generates an ad title and description from keywords.
 * @param keywords The keywords for the ad.
 * @returns The generated title and description.
 */
export async function generateAdFromKeywords(keywords: string): Promise<{ title: string, description: string }> {
    const titlePrompt = `Generate a short, engaging, and SEO-friendly title for a classified ad about: "${keywords}". Title:`;
    const titleResponse = await hf.textGeneration({
        model: 'mistralai/Mistral-7B-Instruct-v0.2',
        inputs: titlePrompt,
        parameters: { max_new_tokens: 15, return_full_text: false, temperature: 0.7 },
    });
    let title = titleResponse.generated_text.replace(/"/g, '').split('\n')[0].trim();
     if (title.endsWith('.') || title.endsWith(',')) {
        title = title.slice(0, -1);
    }

    const descriptionPrompt = `Generate a compelling and detailed classified ad description based on these keywords: "${keywords}". The ad should highlight the key features and benefits. Description:`;
    const descriptionResponse = await hf.textGeneration({
        model: 'mistralai/Mistral-7B-Instruct-v0.2',
        inputs: descriptionPrompt,
        parameters: { max_new_tokens: 100, return_full_text: false, temperature: 0.8 },
    });
    const description = descriptionResponse.generated_text.trim();

    return { title, description };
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
  ): Promise<{ response: string }> {
    const response = await hf.chatCompletion({
      model: 'mistralai/Mistral-7B-Instruct-v0.2',
      messages: [
        { role: 'system', content: 'You are a helpful AI assistant for the Hagaaty Ads website. Answer questions about the website and help users create ads.' },
        ...history,
        { role: 'user', content: message }
      ],
      max_tokens: 150,
      temperature: 0.7,
    });
  
    const content = response.choices[0].message.content;

    if (!content) {
        throw new Error('Failed to get a response from the model.');
    }
  
    return { response: content };
}
