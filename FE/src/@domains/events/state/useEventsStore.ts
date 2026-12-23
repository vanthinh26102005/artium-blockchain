// react
import { useEffect } from 'react'

// third-party
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

// @domains - events
import { type Event, type EventStatus } from '@domains/events/components/cards/EventCard'
import eventsApis from '@shared/apis/eventsApis'
import { mapApiEventToEvent } from '@domains/events/utils/eventMappers'

type EventsState = {
  allEvents: Event[]
  isLoading: boolean
  hasLoaded: boolean
  error?: string | null
  loadDiscoverEvents: () => Promise<void>
  updateRsvpStatus: (eventId: string, status: EventStatus) => void
}

export const useEventsStore = create<EventsState>((set, get) => ({
  allEvents: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  loadDiscoverEvents: async () => {
    if (get().isLoading) return
    set({ isLoading: true, error: null })
    try {
      const events = await eventsApis.getDiscoverEvents()
      set({
        allEvents: events.map((event) => mapApiEventToEvent(event)),
        isLoading: false,
        hasLoaded: true,
      })
    } catch (error) {
      set({
        isLoading: false,
        hasLoaded: true,
        error: error instanceof Error ? error.message : 'Failed to load events',
      })
    }
  },

  updateRsvpStatus: (eventId, status) => {
    set((state) => ({
      allEvents: state.allEvents.map((event) =>
        event.id === eventId ? { ...event, rsvpStatus: status } : event,
      ),
    }))
  },
}))

// Selectors for components to use - use useShallow to prevent infinite loops
export const useDiscoverEvents = () => {
  const hasLoaded = useEventsStore((state) => state.hasLoaded)
  const loadDiscoverEvents = useEventsStore((state) => state.loadDiscoverEvents)

  useEffect(() => {
    if (!hasLoaded) void loadDiscoverEvents()
  }, [hasLoaded, loadDiscoverEvents])

  return useEventsStore((state) => state.allEvents)
}

export const useYourEvents = () => {
  useDiscoverEvents()
  return useEventsStore(
    useShallow((state) => state.allEvents.filter((event) => event.rsvpStatus === 'going')),
  )
}
