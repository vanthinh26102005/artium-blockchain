import { useState, useEffect, useCallback } from 'react'

const RECENT_SEARCHES_KEY = 'artium_recent_searches'
const RECENTLY_VIEWED_KEY = 'artium_recently_viewed'
const MAX_RECENT_SEARCHES = 5
const MAX_RECENTLY_VIEWED = 8

type RecentlyViewedItem = {
  id: string
  imageUrl: string
  title: string
  artist?: string
  viewedAt: number
}

export const useSearchHistory = () => {
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedSearches = localStorage.getItem(RECENT_SEARCHES_KEY)
      const savedViewed = localStorage.getItem(RECENTLY_VIEWED_KEY)

      if (savedSearches) {
        setRecentSearches(JSON.parse(savedSearches))
      }

      if (savedViewed) {
        setRecentlyViewed(JSON.parse(savedViewed))
      }
    } catch (error) {
      console.error('Failed to load search history:', error)
    }
  }, [])

  // Add a search to recent searches
  const addRecentSearch = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) return

    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s !== searchQuery)
      const updated = [searchQuery, ...filtered].slice(0, MAX_RECENT_SEARCHES)

      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated))
      } catch (error) {
        console.error('Failed to save recent search:', error)
      }

      return updated
    })
  }, [])

  // Remove a search from recent searches
  const removeRecentSearch = useCallback((searchQuery: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== searchQuery)

      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated))
      } catch (error) {
        console.error('Failed to remove recent search:', error)
      }

      return updated
    })
  }, [])

  // Clear all recent searches
  const clearRecentSearches = useCallback(() => {
    setRecentSearches([])
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY)
    } catch (error) {
      console.error('Failed to clear recent searches:', error)
    }
  }, [])

  // Add an item to recently viewed
  const addRecentlyViewed = useCallback((item: Omit<RecentlyViewedItem, 'viewedAt'>) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((i) => i.id !== item.id)
      const updated = [{ ...item, viewedAt: Date.now() }, ...filtered].slice(0, MAX_RECENTLY_VIEWED)

      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated))
      } catch (error) {
        console.error('Failed to save recently viewed:', error)
      }

      return updated
    })
  }, [])

  // Remove an item from recently viewed
  const removeRecentlyViewed = useCallback((itemId: string) => {
    setRecentlyViewed((prev) => {
      const updated = prev.filter((i) => i.id !== itemId)

      try {
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated))
      } catch (error) {
        console.error('Failed to remove recently viewed:', error)
      }

      return updated
    })
  }, [])

  // Clear all recently viewed
  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([])
    try {
      localStorage.removeItem(RECENTLY_VIEWED_KEY)
    } catch (error) {
      console.error('Failed to clear recently viewed:', error)
    }
  }, [])

  return {
    recentSearches,
    recentlyViewed,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    addRecentlyViewed,
    removeRecentlyViewed,
    clearRecentlyViewed,
  }
}
