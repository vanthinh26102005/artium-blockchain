import { useEffect, useState } from 'react'
import type { DiscoverArtwork } from '@domains/discover/mock/mockArtworks'
import { mapArtworkToDiscover } from '@domains/discover/utils/discoverMappers'
import artworkApis from '@shared/apis/artworkApis'

export const useNewArtworks = (take: number) => {
  const [artworks, setArtworks] = useState<DiscoverArtwork[]>([])

  useEffect(() => {
    let cancelled = false

    artworkApis
      .listArtworksPaginated({ status: 'ACTIVE', take }, { auth: false })
      .then(({ data }) => {
        if (!cancelled) setArtworks(data.map(mapArtworkToDiscover))
      })
      .catch((err) => console.error('Failed to load new artworks:', err))

    return () => {
      cancelled = true
    }
  }, [take])

  return artworks
}
