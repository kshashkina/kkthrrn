import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    kind: z.string(),
    category: z.enum(['app', 'landing', 'business']),
    year: z.number(),
    line: z.string(),
    fact: z.string(),
    role: z.string(),
    stack: z.string(),
    concept: z.boolean().default(false),
    live: z.url().optional(),
    demo: z.string().optional(),
    url: z.string(),
    preview: z.string(),
    previewMobile: z.string(),
    video: z.string().optional(),
    videoMobile: z.string().optional(),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    next: z.string(),
  }),
});

export const collections = { work };
