import OpenAI from 'openai';
import slugify from 'slugify';
import { v4 as uuid } from 'uuid';

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const defaultTitle = () => `AI Blog ${uuid().slice(0, 8)}`;

function extractText(response) {
  if (!response) return '';

  const fromOutput =
    response.output
      ?.flatMap((item) =>
        item.content
          ?.filter((chunk) => chunk.type === 'text')
          .map((chunk) => chunk.text) ?? []
      )
      .join('\n')
      .trim() ?? '';

  if (fromOutput) return fromOutput;

  if (Array.isArray(response.output_text)) {
    return response.output_text.join('\n').trim();
  }

  const choice =
    response.choices?.[0]?.message?.content ||
    response.choices?.[0]?.text ||
    '';
  if (Array.isArray(choice)) {
    return choice
      .map((part) => part.text || part)
      .join('\n')
      .trim();
  }

  return typeof choice === 'string' ? choice.trim() : '';
}

function deriveTitle(markdown) {
  const match = markdown.match(/^#\s+(.+)/m);
  if (match) {
    return match[1].trim();
  }
  return defaultTitle();
}

export async function generateBlog({
  topic,
  tone,
  length,
  keywords = '',
} = {}) {
  if (!client) {
    throw new Error('Missing OPENAI_API_KEY. Unable to generate blog.');
  }

  const keywordLine = keywords
    ? `Include the following keywords naturally: ${keywords}.`
    : '';

  const prompt = `You are BlogForge AI, an expert copywriter.
Write a full blog post in Markdown about "${topic}" using a ${tone} tone.
Target length: approximately ${length} words.
Structure requirements:
- Start with an engaging H1 title (just one H1).
- Follow with a short introduction paragraph.
- Include at least three H2 sections and optional H3s.
- Add bullet lists or numbered lists where relevant.
- Finish with a concise conclusion and call-to-action.
${keywordLine}
Use clear Markdown formatting, code fences when referencing code, and avoid placeholder text.`;

  const response = await client.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    temperature: 0.7,
  });

  const content = extractText(response);
  const title = deriveTitle(content);
  const slug = slugify(title, { lower: true, strict: true }) || uuid();

  return { title, slug, content };
}

export async function generateImage(title) {
  if (!client) {
    return null;
  }

  try {
    const response = await client.images.generate({
      model: 'dall-e-3',
      prompt: `Create a stunning, photorealistic hero image for a blog titled "${title}". The image should be modern, inspiring, and suitable as a wide header.`,
      size: '1024x1024',
      quality: 'high',
    });
    return response.data?.[0]?.url ?? null;
  } catch (error) {
    console.error('Image generation failed:', error.message);
    return null;
  }
}

