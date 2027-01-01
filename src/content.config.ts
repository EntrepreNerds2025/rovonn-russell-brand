import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const text = z.string().trim().min(1)
const article = z.object({
  published: z.literal(true),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).refine(v => v !== 'category'),
  title: text,
  date: z.iso.date(),
  updated: z.iso.date().optional(),
  author: z.literal('rovonn-russell'),
  category: text,
  tags: z.array(text).default([]),
  excerpt: text,
  seoTitle: text.optional(),
  metaDescription: text.optional(),
  heroImage: z.string().regex(/^\/(assets|blog)\/[\w./-]+$/),
  heroImageAlt: text,
  faq: z.array(z.object({ question: text, answer: text })).default([])
})
export const collections = {
  blog: defineCollection({
    loader: glob({
      base: './content/blog',
      pattern: ['*.md', '!*.distribution.md'],
      generateId: ({ entry }) => entry.replace(/\.md$/, '')
    }),
    schema: z.union([article, z.object({ published: z.literal(false) })])
  })
}
