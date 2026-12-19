import { apiFetch } from '@/lib/api'

export interface SpeciesVerbItem {
  id?: string
  species: string
  label: string
  verb: string
  icon?: string
  is_active?: boolean
}

// Fallback in-memory map
let dynamicVerbMap: Record<string, string> = {
  dog: 'Bark',
  dogs: 'Bark',
  cat: 'Meow',
  cats: 'Meow',
  rabbit: 'Thump',
  rabbits: 'Thump',
  bird: 'Chirp',
  birds: 'Chirp',
  fish: 'Bubble',
  fishes: 'Bubble',
  hamster: 'Squeak',
  hamsters: 'Squeak',
  parrot: 'Squawk',
  parrots: 'Squawk',
  turtle: 'Nudge',
  turtles: 'Nudge',
  guinea_pig: 'Wheek',
  guinea_pigs: 'Wheek',
  other: 'Woof',
  unknown: 'Woof',
}

let isFetched = false

/**
 * Fetch latest species verb mappings from backend database
 */
export async function loadSpeciesVerbsFromDB(): Promise<Record<string, string>> {
  try {
    const data = await apiFetch('/auth/species-verbs')
    if (Array.isArray(data) && data.length > 0) {
      const newMap: Record<string, string> = { ...dynamicVerbMap }
      data.forEach((item: SpeciesVerbItem) => {
        if (item.species && item.verb) {
          const key = item.species.toLowerCase().trim().replace(/[\s-]+/g, '_')
          newMap[key] = item.verb
          newMap[`${key}s`] = item.verb
        }
      })
      dynamicVerbMap = newMap
      isFetched = true
    }
  } catch (err) {
    console.error('[petVerbMap] Failed to load species verbs from DB:', err)
  }
  return dynamicVerbMap
}

function canLoadSpeciesVerbs(): boolean {
  // jsdom sets `window`, but Node fetch cannot resolve a relative /api/backend URL.
  if (typeof window === 'undefined' || process.env.VITEST) return false
  return !isFetched
}

// Refresh the fallback map once in the browser. Tests keep the in-memory map.
if (canLoadSpeciesVerbs()) {
  loadSpeciesVerbsFromDB()
}

export const DEFAULT_COMMENT_VERB = 'Sniff'
export const DEFAULT_POST_VERB = 'Bark'

function normalizeSpeciesKey(species: string): string {
  return species.toLowerCase().trim().replace(/[\s-]+/g, '_')
}

function lookupVerb(species: string): string | undefined {
  const key = normalizeSpeciesKey(species)
  if (dynamicVerbMap[key]) return dynamicVerbMap[key]
  if (key.endsWith('s') && key.length > 3) {
    const singular = key.endsWith('es') ? key.slice(0, -2) : key.slice(0, -1)
    if (dynamicVerbMap[singular]) return dynamicVerbMap[singular]
    if (dynamicVerbMap[key.slice(0, -1)]) return dynamicVerbMap[key.slice(0, -1)]
  }
  return undefined
}

export function getPetSpecies(pet?: { species?: string | null; pet_type?: string | null; breed?: string | null } | null): string | undefined {
  const value = pet?.species || pet?.pet_type || inferPetTypeFromBreed(pet?.breed)
  return value ? String(value) : undefined
}

function inferPetTypeFromBreed(breed?: string | null): string | undefined {
  if (!breed) return undefined
  const normalized = breed.toLowerCase().trim()
  if (/\b(cat|kitten|feline|persian|siamese|ragdoll|mainecoon|shorthair|bengal|sphynx|birman|burmese|chartreux|himalayan|manx|mau|munchkin|nebelung|ocicat|oriental|pixiebob|ragamuffin|savannah|scottish|selkirk|somali|tonkinese|turkish)\b/i.test(normalized)) return 'cats'
  if (/\b(rabbit|bunny|lop|holland|rex|lionhead|flemish|angora|chinchilla|harlequin|havana|sable|silver|tan)\b/i.test(normalized)) return 'rabbits'
  if (/\b(bird|parrot|cockatiel|budgie|canary|macaw|finch|cockatoo|conure|lovebird|lorikeet|pigeon|dove|parakeet)\b/i.test(normalized)) return 'birds'
  if (/\b(hamster|gerbil|mouse|rat)\b/i.test(normalized)) return 'hamsters'
  if (/\b(fish|goldfish|guppy|betta|tetra|cichlid|molly)\b/i.test(normalized)) return 'fishes'
  if (/\b(turtle|tortoise)\b/i.test(normalized)) return 'turtles'
  if (/\b(guinea|cavy)\b/i.test(normalized)) return 'guinea_pigs'
  if (/\b(dog|puppy|retriever|shepherd|lab|labrador|beagle|poodle|husky|pug|bulldog|indie|terrier|boxer|chihuahua|dachshund|dobermann|pointer|rottweiler|pomeranian|shih tzu|spitz|mastiff|dalmatian|corgi|hound|spaniel|akita|malamute|samoyed|schnauzer|st\.? bernard|great dane|chow chow|basenji|basset)\b/i.test(normalized)) return 'dogs'
  return undefined
}

export function getCommentVerb(_species?: string | null): string {
  return DEFAULT_COMMENT_VERB
}

export function getCommentVerbPlural(
  _species: string | null | undefined,
  count: number
): string {
  if (count === 1) return DEFAULT_COMMENT_VERB
  return `${DEFAULT_COMMENT_VERB}s`
}

export function getPostVerb(species: string | null | undefined): string {
  if (!species) return DEFAULT_POST_VERB
  return lookupVerb(species) ?? DEFAULT_POST_VERB
}

export function getPostVerbPlural(species: string | null | undefined, count = 2): string {
  const verb = getPostVerb(species)
  if (count === 1) return verb
  return `${verb}s`
}
