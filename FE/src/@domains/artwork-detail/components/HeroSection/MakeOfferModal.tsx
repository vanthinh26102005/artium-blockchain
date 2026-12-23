import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/router'
import { useAuthStore } from '@domains/auth/stores/useAuthStore'
import messagingApis from '@shared/apis/messagingApis'
import { Button } from '@shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@shared/components/ui/dialog'
import { Input } from '@shared/components/ui/input'
import { Textarea } from '@shared/components/ui/textarea'
import type { ArtworkDetail } from '../../types'

type MakeOfferModalProps = {
  artwork: ArtworkDetail
  onClose: () => void
}

export const MakeOfferModal = ({ artwork, onClose }: MakeOfferModalProps) => {
  const router = useRouter()
  const userId = useAuthStore((state) => state.user?.id)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = Number(amount)
    if (!userId || !artwork.sellerId || !Number.isFinite(value) || value <= 0) return

    setIsSubmitting(true)
    setError(null)

    try {
      const conversation = await messagingApis.createConversation({
        participantIds: [userId, artwork.sellerId],
      })
      const price = value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
      const link = `${window.location.origin}/artworks/${artwork.id}`
      await messagingApis.sendMessage({
        senderId: userId,
        conversationId: conversation.id,
        content: [`Offer: ${price} for "${artwork.title}"`, note.trim(), link]
          .filter(Boolean)
          .join('\n'),
      })
      await router.push('/messages')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your offer.')
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl bg-white p-6">
        <DialogTitle className="text-xl font-semibold text-slate-900">Make an offer</DialogTitle>
        <DialogDescription className="text-sm text-slate-600">
          Your offer for {artwork.title} is sent to the seller as a message. You are not charged.
        </DialogDescription>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Amount (USD)
            <Input
              type="number"
              min="1"
              step="0.01"
              required
              autoFocus
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Note (optional)
            <Textarea
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-rose-600">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || !amount} className="w-full">
            {isSubmitting ? 'Sending...' : 'Send offer'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
