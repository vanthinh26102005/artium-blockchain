import { type DiscoverTabKey } from '@domains/discover/constants/discoverTabs'

interface DiscoverToolbarConfig {
  placeholder: string
  hideSearch?: boolean
  filtersEnabled?: boolean
}

export const DISCOVER_TOOLBAR_CONFIG: Record<DiscoverTabKey, DiscoverToolbarConfig> = {
  'top-picks': {
    placeholder: 'Try "Dreamy" artworks',
  },
  artworks: {
    placeholder: 'Search artworks',
    filtersEnabled: true,
  },
  profiles: {
    placeholder: 'Search profiles',
  },
  moments: {
    placeholder: 'Search videos',
  },
  events: {
    placeholder: 'Search by title, location, artist or gallery name',
  },
  'get-inspired': {
    placeholder: '',
    hideSearch: true,
  },
}
