// third-party
import { Search, SlidersHorizontal } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

// @domains - discover
import { type DiscoverTabKey } from '@domains/discover/constants/discoverTabs'
import { DISCOVER_TOOLBAR_CONFIG } from '@domains/discover/constants/discoverToolbarConfig'
import { SearchDropdown } from '@domains/discover/components/search/SearchDropdown'
import { EMPTY_ARTWORK_FILTERS, type ArtworkFilters } from '@domains/discover/state/useDiscoverState'
import { useSearchHistory } from '@domains/discover/state/useSearchHistory'

type DiscoverToolbarProps = {
  activeTabKey: DiscoverTabKey
  searchQuery: string
  onSearchChange: (value: string) => void
  filters: ArtworkFilters
  onFiltersChange: (filters: ArtworkFilters) => void
  openFilters: boolean
  onToggleFilters: () => void
}

export const DiscoverToolbar = ({
  activeTabKey,
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
  openFilters,
  onToggleFilters,
}: DiscoverToolbarProps) => {
  // -- state --
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const {
    recentSearches,
    recentlyViewed,
    addRecentSearch,
    removeRecentSearch,
    removeRecentlyViewed,
  } = useSearchHistory()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // -- derived --
  const config = DISCOVER_TOOLBAR_CONFIG[activeTabKey]
  const shouldShowSearch = !config.hideSearch
  const shouldShowFilters = Boolean(config.filtersEnabled)
  const placeholder = config.placeholder
  const filterPanelId = `discover-${activeTabKey}-filters`

  // -- handlers --
  const handleSearchFocus = () => {
    setIsSearchFocused(true)
  }

  const handleSuggestionClick = (text: string) => {
    onSearchChange(text)
    addRecentSearch(text)
    setIsSearchFocused(false)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery)
      setIsSearchFocused(false)
    }
  }

  // -- render --
  if (!shouldShowSearch && !shouldShowFilters) {
    return null
  }

  return (
    <div className="sticky top-20 z-20 w-full flex-none bg-white xl:w-auto">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-3 lg:justify-end">
        {shouldShowSearch ? (
          <div
            ref={searchContainerRef}
            className="relative w-full sm:w-80 md:w-[360px] lg:w-96 xl:w-[420px] 2xl:w-[460px]"
          >
            <form onSubmit={handleSearchSubmit}>
              <label className="flex h-10.75 w-full items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition focus-within:border-slate-300 focus-within:ring-2 focus-within:ring-slate-200">
                {/* search */}
                <Search className="h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => onSearchChange(event.target.value)}
                  onFocus={handleSearchFocus}
                  placeholder={placeholder}
                  aria-label="Search"
                  inputMode="search"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="h-full flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </label>
            </form>

            <SearchDropdown
              isOpen={isSearchFocused}
              searchQuery={searchQuery}
              recentSearches={recentSearches}
              recentlyViewed={recentlyViewed}
              onSuggestionClick={handleSuggestionClick}
              onRemoveRecentSearch={removeRecentSearch}
              onRemoveRecentlyViewed={removeRecentlyViewed}
              onClose={() => setIsSearchFocused(false)}
            />
          </div>
        ) : null}
        {shouldShowFilters ? (
          <div className="relative flex w-full justify-start sm:w-auto">
            {/* filters */}
            <button
              type="button"
              onClick={onToggleFilters}
              aria-expanded={openFilters}
              aria-controls={filterPanelId}
              className="inline-flex h-10.75 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
            {openFilters ? (
              <div
                id={filterPanelId}
                role="dialog"
                aria-label="Artwork filters"
                className="absolute top-full left-0 z-30 mt-3 w-[calc(100vw-2rem)] max-w-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm text-slate-600 shadow-xl shadow-slate-900/10 sm:right-0 sm:left-auto sm:w-[280px]"
              >
                <div className="h-1 w-full bg-slate-950" />
                <div className="space-y-4 p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs font-medium text-slate-700">
                      Min price
                      <input
                        type="number"
                        min="0"
                        value={filters.minPrice}
                        onChange={(event) =>
                          onFiltersChange({ ...filters, minPrice: event.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                      />
                    </label>
                    <label className="text-xs font-medium text-slate-700">
                      Max price
                      <input
                        type="number"
                        min="0"
                        value={filters.maxPrice}
                        onChange={(event) =>
                          onFiltersChange({ ...filters, maxPrice: event.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block text-xs font-medium text-slate-700">
                    Sort by
                    <select
                      value={filters.sort}
                      onChange={(event) =>
                        onFiltersChange({
                          ...filters,
                          sort: event.target.value as ArtworkFilters['sort'],
                        })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="">Newest</option>
                      <option value="price:asc">Price: low to high</option>
                      <option value="price:desc">Price: high to low</option>
                      <option value="likeCount:desc">Most liked</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => onFiltersChange(EMPTY_ARTWORK_FILTERS)}
                    className="text-sm font-medium text-slate-700 underline"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
