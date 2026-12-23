// react
import { useCallback } from 'react'

// third-party
import { Masonry } from 'masonic'

// @domains - discover
import { DiscoveryArtworkCard } from '@domains/discover/components/cards/DiscoveryArtworkCard'
import type { ArtworkFilters } from '@domains/discover/state/useDiscoverState'
import type { DiscoverArtwork } from '@domains/discover/mock/mockArtworks'
import { ArtworkSkeleton } from '@domains/discover/components/skeletons/DiscoverSkeletons'
import { mapArtworkToDiscover } from '@domains/discover/utils/discoverMappers'

// @shared
import artworkApis from '@shared/apis/artworkApis'
import { useApiInfiniteScroll } from '@shared/hooks/useApiInfiniteScroll'
import { InfiniteScrollSentinel } from '@shared/components/ui/InfiniteScrollSentinel'

type ArtworksGridProps = {
  searchQuery?: string
  filters: ArtworkFilters
}

const DISCOVER_CLIENT_CACHE_OPTIONS = {
  auth: false,
  dedupe: true,
  clientCacheTtlMs: 30000,
}

const MasonryCard = ({ data }: { data: DiscoverArtwork }) => {
  return <DiscoveryArtworkCard artwork={data} />
}

export const ArtworksGrid = ({ searchQuery = '', filters }: ArtworksGridProps) => {
  // -- fetch --
  const { minPrice, maxPrice, sort } = filters
  const fetchPage = useCallback(
    async (skip: number, take: number, signal?: AbortSignal) => {
      const [sortBy, sortOrder] = sort ? sort.split(':') : []
      const result = await artworkApis.listArtworksPaginated(
        {
          skip,
          take,
          q: searchQuery || undefined,
          status: 'ACTIVE',
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          sortBy,
          sortOrder,
        },
        {
          ...DISCOVER_CLIENT_CACHE_OPTIONS,
          signal,
        },
      )
      return {
        data: result.data.map(mapArtworkToDiscover),
        hasMore: result.pagination.hasNext,
      }
    },
    [searchQuery, minPrice, maxPrice, sort],
  )

  const { displayedItems, isLoading, hasMore, loadMore, error } = useApiInfiniteScroll({
    fetchPage,
    pageSize: 18,
    searchQuery,
  })

  // -- render --
  if (error) {
    return (
      <div className="mt-6 text-center text-sm text-red-500">
        Failed to load artworks. Please try again later.
      </div>
    )
  }

  if (!isLoading && displayedItems.length === 0) {
    return (
      <div className="mt-6 text-center text-sm text-slate-500">
        No artworks found{searchQuery ? ` for "${searchQuery}"` : ''}.
      </div>
    )
  }

  return (
    <div className="mt-6">
      {/* masonry */}
      {displayedItems.length > 0 && (
        <Masonry
          key={`${searchQuery}|${minPrice}|${maxPrice}|${sort}`}
          items={displayedItems}
          columnWidth={160}
          columnGutter={16}
          rowGutter={16}
          overscanBy={2}
          maxColumnCount={6}
          scrollFps={12}
          render={MasonryCard}
          itemKey={(item) => item.id}
          className="w-full"
          ssrWidth={1200}
          ssrHeight={800}
        />
      )}

      {/* skeletons */}
      {isLoading && (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ArtworkSkeleton key={i} />
          ))}
        </div>
      )}

      {/* sentinel */}
      <InfiniteScrollSentinel onLoadMore={loadMore} hasMore={hasMore} isLoading={isLoading} />
    </div>
  )
}
