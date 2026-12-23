import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { Metadata } from '@/components/SEO/Metadata'
import { SidebarLayout } from '@shared/components/layout/SidebarLayout'
import type { NextPageWithLayout } from '@shared/types/next'
import { EDITORIAL_ITEMS } from '@domains/editorial/data/editorials'
import { EventCard, Event, EventStatus } from '@domains/events/components/cards/EventCard'
import { HostingEvent } from '@domains/events/state/useHostingEventsStore'
import { InviteEventModal } from '@domains/events/modals/InviteEventModal'
import { ShareEventModal } from '@domains/events/modals/ShareEventModal'
import { useNewArtworks } from '@domains/home/hooks/useNewArtworks'
import { ToastPortal } from '@domains/events/components/ui/ToastPortal'
import { useDiscoverEvents, useEventsStore } from '@domains/events/state/useEventsStore'

const priceFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
})

// Use real editorial data for the editorials section
const EDITORIALS_DATA = EDITORIAL_ITEMS.slice(0, 20).map((item) => ({
    id: item.id,
    title: item.title,
    author: item.author,
    imageUrl: item.imageUrl,
}))

const SectionDetail: NextPageWithLayout = () => {
    const router = useRouter()
    const { section } = router.query
    const events = useDiscoverEvents()
    const newArtworks = useNewArtworks(40)
    const updateRsvpStatus = useEventsStore(state => state.updateRsvpStatus)

    const [inviteModalOpen, setInviteModalOpen] = useState(false)
    const [inviteModalEvent, setInviteModalEvent] = useState<HostingEvent | null>(null)
    const [shareModalOpen, setShareModalOpen] = useState(false)
    const [shareModalEvent, setShareModalEvent] = useState<HostingEvent | null>(null)
    const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null)

    const handleRsvpChange = (eventId: string, status: EventStatus) => {
        updateRsvpStatus(eventId, status)
        setToast({
            message: 'Your response updated!',
            variant: 'success',
        })
        setTimeout(() => setToast(null), 3000)
    }

    const handleInvite = (event: Event) => {
        setInviteModalEvent(event as unknown as HostingEvent)
        setInviteModalOpen(true)
    }

    const handleShare = (event: Event) => {
        setShareModalEvent(event as unknown as HostingEvent)
        setShareModalOpen(true)
    }

    // Determine title based on section param
    const getTitle = () => {
        if (section === 'editorials') return 'Weekly Editorials For You'
        if (section === 'new-artworks') return 'New Artworks'
        if (section === 'events') return 'Upcoming Events'
        return 'Collection'
    }

    const handleEditorialClick = (id: string) => {
        router.push(`/editorial/${id}`)
    }

    return (
        <>
            <Metadata title={`${getTitle()} | Artium`} />
            <div className="w-full min-h-[80vh] px-6 py-8 pb-48">
                <div className="mb-8">
                    <Link
                        href="/homepage"
                        className="mb-4 inline-flex items-center text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900"
                    >
                        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold text-slate-900">{getTitle()}</h1>
                </div>

                {/* Masonry Layout for Editorials and Artworks */}
                {(section === 'editorials' || section === 'new-artworks') && (
                    <div className="gap-6 columns-1 md:columns-2 lg:columns-3 xl:columns-4">
                        {section === 'editorials' && EDITORIALS_DATA.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => handleEditorialClick(item.id)}
                                className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                            >
                                <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="h-auto w-full object-cover"
                                />
                                <div className="p-4">
                                    <h3 className="mb-1 line-clamp-2 font-bold text-slate-900">{item.title}</h3>
                                    <p className="text-sm text-slate-500">By {item.author}</p>
                                </div>
                            </div>
                        ))}
                        {section === 'new-artworks' && newArtworks.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => router.push(`/artworks/${item.id}`)}
                                className="mb-6 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                            >
                                <img
                                    src={item.imageMedium}
                                    alt={item.title}
                                    className="h-auto w-full object-cover"
                                />
                                <div className="p-4">
                                    <h3 className="mb-1 font-bold text-slate-900">{item.title}</h3>
                                    <p className="mb-3 text-sm text-slate-500">By {item.creator.fullName}</p>
                                    <div className="flex items-center">
                                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-900">
                                            <span className={`h-1.5 w-1.5 rounded-full ${item.isSold ? 'bg-slate-400' : 'bg-blue-600'}`}></span>
                                            {item.isSold ? 'Sold' : priceFormatter.format(item.price)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Grid Layout for Events to maintain card aspect ratio and size */}
                {section === 'events' && (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-6">
                        {events.map((item) => (
                            <div
                                key={item.id}
                                className="w-full"
                            >
                                <EventCard
                                    event={item}
                                    onRsvpChange={handleRsvpChange}
                                    onInvite={handleInvite}
                                    onShare={handleShare}
                                    onClick={(id) => router.push(`/homepage/events/${id}`)}
                                />
                            </div>
                        ))}
                    </div>
                )}

                {section !== 'editorials' && section !== 'new-artworks' && section !== 'events' && (
                    <p className="text-slate-500">This section does not exist.</p>
                )}

                {/* Invite Event Modal */}
                {inviteModalEvent && (
                    <InviteEventModal
                        open={inviteModalOpen}
                        onOpenChange={setInviteModalOpen}
                        event={inviteModalEvent}
                        onInviteSuccess={(recipientIds) => {
                            console.log(`Invitations sent to ${recipientIds.length} people`)
                        }}
                    />
                )}

                {/* Share Event Modal */}
                {shareModalEvent && (
                    <ShareEventModal
                        open={shareModalOpen}
                        onOpenChange={setShareModalOpen}
                        event={shareModalEvent}
                    />
                )}

                {toast && (
                    <ToastPortal
                        message={toast.message}
                        variant={toast.variant}
                        onClose={() => setToast(null)}
                    />
                )}
            </div>
        </>
    )
}

SectionDetail.getLayout = (page) => <SidebarLayout>{page}</SidebarLayout>

export default SectionDetail
