import { useState } from 'react'
import { MomentDeviceUploadComposer } from '@domains/profile/components/MomentDeviceUploadComposer'
import profileApis, { type CreateMomentInput } from '@shared/apis/profileApis'

type PostMomentModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const PostMomentModal = ({ open, onOpenChange }: PostMomentModalProps) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    setErrorMessage(null)
    onOpenChange(nextOpen)
  }

  const handlePublish = async (input: CreateMomentInput) => {
    setSubmitting(true)
    setErrorMessage(null)

    try {
      await profileApis.createMoment(input)
      handleOpenChange(false)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create moment.')
    } finally {
      setSubmitting(false)
    }
  }

  // Unmount on close so the next moment starts with an empty form.
  if (!open) return null

  return (
    <MomentDeviceUploadComposer
      open
      submitting={submitting}
      errorMessage={errorMessage}
      onOpenChange={handleOpenChange}
      onPublish={handlePublish}
    />
  )
}
