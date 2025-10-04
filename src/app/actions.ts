
'use server';
import { summarizeTargetedSections } from '@/ai/flows/targeted-summary';
import { analyzeTopicConsensus } from '@/ai/flows/analyze-consensus';
import { chatWithData } from '@/ai/flows/chat-with-data';


export async function generateTargetedSummaryAction(
  publicationText: string,
  sections: string[]
) {
  try {
    const result = await summarizeTargetedSections({
      publicationText,
      sectionsToSummarize: sections,
    });
    if (!result || !result.summary) {
      throw new Error('AI summary generation failed.');
    }
    return { summary: result.summary, error: null };
  } catch (error) {
    console.error(error);
    return { summary: null, error: 'Failed to generate summary. Please try again.' };
  }
}

export async function analyzeConsensusAction(topic: string) {
  try {
    const result = await analyzeTopicConsensus({ topic });
    if (!result) {
      throw new Error('AI consensus analysis failed.');
    }
    return { consensus: result, error: null };
  } catch (error) {
    console.error(error);
    return { consensus: null, error: 'Failed to analyze consensus. Please try again.' };
  }
}


export async function chatWithDataAction(question: string) {
    try {
        const result = await chatWithData({ question });
        if (!result) {
            throw new Error('AI chat failed.');
        }
        return { result, error: null };
    } catch (error) {
        console.error(error);
        return { result: null, error: 'Failed to get an answer. Please try again.' };
    }
}
