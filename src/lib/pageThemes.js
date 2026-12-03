import { getFlavor } from '../data/flavors'

export const pageThemes = {
  '/': getFlavor('strawberry-crush').theme,
  '/drinks': getFlavor('mango-sunrise').theme,
  '/menu': getFlavor('matcha-ritual').theme,
  '/story': getFlavor('salted-caramel').theme,
  '/checkout': getFlavor('berry-dream').theme,
}

/** Remembers which hero slide the visitor was on, so coming home feels continuous. */
export const heroMemory = { index: 2 }
