'use client'

import { useState, useEffect } from 'react'
import { Masonry } from 'masonic'
import type { DiscoverArtwork } from '@domains/discover/mock/mockArtworks'
import { mapArtworkToDiscover } from '@domains/discover/utils/discoverMappers'
import artworkApis from '@shared/apis/artworkApis'
import { DiscoveryArtworkCard } from '@domains/discover/components/cards/DiscoveryArtworkCard'

type SimilarArtworksSectionProps = {
    artworkId: string
}

const MasonryCard = ({ data }: { data: DiscoverArtwork }) => {
    return <DiscoveryArtworkCard artwork={data} />
}

const INITIAL_DISPLAY_COUNT = 12
const LOAD_MORE_COUNT = 6

export const SimilarArtworksSection = ({ artworkId }: SimilarArtworksSectionProps) => {
    const [displayCount, setDisplayCount] = useState(INITIAL_DISPLAY_COUNT)
    const [allArtworks, setAllArtworks] = useState<DiscoverArtwork[]>([])

    useEffect(() => {
        let cancelled = false

        artworkApis
            .listArtworksPaginated({ status: 'ACTIVE', take: 25, sortBy: 'likeCount', sortOrder: 'desc' }, { auth: false })
            .then(({ data }) => {
                if (!cancelled) {
                    setAllArtworks(data.filter((item) => item.id !== artworkId).map(mapArtworkToDiscover))
                }
            })
            .catch((err) => console.error('Failed to load more artworks:', err))

        return () => {
            cancelled = true
        }
    }, [artworkId])

    const displayedArtworks = allArtworks.slice(0, displayCount)
    const hasMore = displayCount < allArtworks.length

    const handleLoadMore = () => {
        setDisplayCount(prev => Math.min(prev + LOAD_MORE_COUNT, allArtworks.length))
    }

    if (allArtworks.length === 0) return null

    return (
        <section className="mb-12">
            {/* Title */}
            <h2 className="mb-8 text-center font-medium text-slate-900" style={{ fontFamily: 'Inter', fontSize: '28px', lineHeight: '100%', fontWeight: 500, letterSpacing: '0%' }}>
                More artworks you may like
            </h2>

            {/* Masonry Grid */}
            <Masonry
                key={artworkId}
                items={displayedArtworks}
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

            {/* Load More Button */}
            {hasMore && (
                <div className="mt-8 flex justify-center">
                    <button
                        onClick={handleLoadMore}
                        className="cursor-pointer rounded-full border border-slate-300 bg-white px-8 py-3 font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                        style={{ fontFamily: 'Inter', fontSize: '16px', lineHeight: '24px', fontWeight: 500, letterSpacing: '0%' }}
                    >
                        Load More
                    </button>
                </div>
            )}
        </section>
    )
}
