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
    home: z.boolean().default(true),
    live: z.url().optional(),
    demo: z.string().optional(),
    url: z.string(),
    preview: z.string(),
    previewMobile: z.string(),
    // Sites that work in steps: names of the screens. The preview then pages sideways through
    // /previews/<slug>-1-d.webp, -2-d.webp… (and -m) instead of scrolling one long screenshot.
    steps: z.array(z.string()).optional(),
    video: z.string().optional(),
    videoMobile: z.string().optional(),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    next: z.string(),
  }),
});

// Client reviews: one file per review, added after the client sends the /review form.
const reviews = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/reviews' }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    business: z.string(),
    city: z.string().optional(),
    url: z.url().optional(),
    rating: z.number().min(1).max(5).default(5),
    quote: z.string(),
    work: z.string().optional(),
    date: z.coerce.date(),
    order: z.number().default(0),
  }),
});

export const collections = { work, reviews };
