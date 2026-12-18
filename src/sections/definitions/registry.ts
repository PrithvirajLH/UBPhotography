/**
 * The 24-type registry: definitions, the discriminated union of section instances, and lookups.
 * Definitions only; renderers are registered per sprint through the typed renderer map in `src/sections/index.ts`.
 */
import { z } from 'zod';
import { instanceSchemaOf, type AnySectionDefinition } from './define';
import { collectionsStrip, contactCta, featuredWork, heroCinematic, signatureExperience, teaserLink, testimonials } from './home';
import { collectionProjects, filmsIndex, workIndex } from './listings';
import { aboutProfile, contactChannels, inquiryForm, legalDocument, notfoundRecovery, recognitionList, servicesList, socialLinks } from './pages';
import { filmFeature, galleryGrid, projectCredits, projectNext, storyMedia, textBlock } from './story';

/** Catalogue order of content model 4.3. */
export const sectionDefinitions = [
  heroCinematic,
  signatureExperience,
  featuredWork,
  collectionsStrip,
  workIndex,
  collectionProjects,
  filmsIndex,
  textBlock,
  storyMedia,
  galleryGrid,
  filmFeature,
  projectCredits,
  projectNext,
  teaserLink,
  aboutProfile,
  servicesList,
  contactCta,
  contactChannels,
  inquiryForm,
  testimonials,
  recognitionList,
  socialLinks,
  legalDocument,
  notfoundRecovery,
] as const;

export type SectionDefinitionUnion = (typeof sectionDefinitions)[number];
export type SectionType = SectionDefinitionUnion['type'];

export const SECTION_TYPES = sectionDefinitions.map((d) => d.type) as readonly SectionType[];

const byType = new Map<string, AnySectionDefinition>(sectionDefinitions.map((d) => [d.type, d as AnySectionDefinition]));

export function getSectionDefinition(type: string): AnySectionDefinition | undefined {
  return byType.get(type);
}

/** Per-type instance schemas (common fields + type's closed enums + content). */
export const sectionInstanceSchemas = [
  instanceSchemaOf(heroCinematic),
  instanceSchemaOf(signatureExperience),
  instanceSchemaOf(featuredWork),
  instanceSchemaOf(collectionsStrip),
  instanceSchemaOf(workIndex),
  instanceSchemaOf(collectionProjects),
  instanceSchemaOf(filmsIndex),
  instanceSchemaOf(textBlock),
  instanceSchemaOf(storyMedia),
  instanceSchemaOf(galleryGrid),
  instanceSchemaOf(filmFeature),
  instanceSchemaOf(projectCredits),
  instanceSchemaOf(projectNext),
  instanceSchemaOf(teaserLink),
  instanceSchemaOf(aboutProfile),
  instanceSchemaOf(servicesList),
  instanceSchemaOf(contactCta),
  instanceSchemaOf(contactChannels),
  instanceSchemaOf(inquiryForm),
  instanceSchemaOf(testimonials),
  instanceSchemaOf(recognitionList),
  instanceSchemaOf(socialLinks),
  instanceSchemaOf(legalDocument),
  instanceSchemaOf(notfoundRecovery),
] as const;

/** Content model 3.7: `z.discriminatedUnion('type', ...)` generated from the registry. Current-version data only. */
export const sectionInstanceSchema = z.discriminatedUnion('type', sectionInstanceSchemas);
export type SectionInstance = z.infer<typeof sectionInstanceSchema>;
export type SectionOf<T extends SectionType> = Extract<SectionInstance, { type: T }>;
