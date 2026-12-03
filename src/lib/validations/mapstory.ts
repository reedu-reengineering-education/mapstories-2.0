// import { Visibility } from '@prisma/client'
import { StoryBasemap, StoryMode } from '@prisma/client'
import * as z from 'zod'

export const createMapstorySchema = z.object({
  name: z.string().min(3).max(100),
  mode: z.enum([StoryMode.NORMAL, StoryMode.TIMELINE]),
})

export const updateMapstorySchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string(),
  author: z.string(),
  mode: z.enum([StoryMode.NORMAL, StoryMode.TIMELINE]),
  visibility: z.enum(['PRIVATE', 'PUBLIC']),
  themeId: z.string().nullable().optional(),
  lines: z.boolean(),
  community: z.boolean(),
  basemap: z.nativeEnum(StoryBasemap).optional(),
})

export const copyMapstorySchema = z.object({
  name: z.string().min(3).max(100),
})
