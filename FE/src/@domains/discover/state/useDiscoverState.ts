// react
import { useState } from 'react'

export type ArtworkFilters = {
  minPrice: string
  maxPrice: string
  sort: '' | 'price:asc' | 'price:desc' | 'likeCount:desc'
}

export const EMPTY_ARTWORK_FILTERS: ArtworkFilters = { minPrice: '', maxPrice: '', sort: '' }

export const useDiscoverState = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<ArtworkFilters>(EMPTY_ARTWORK_FILTERS)
  const [openFilters, setOpenFilters] = useState(false)

  return {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    openFilters,
    setOpenFilters,
  }
}
