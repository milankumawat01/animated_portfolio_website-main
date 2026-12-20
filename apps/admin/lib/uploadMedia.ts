import { useAction, useMutation } from 'convex/react'
import { api } from '@portfolio/backend/convex/_generated/api'

const UPLOAD_TIMEOUT_MS = 60_000

/** Upload an image straight to R2 via a presigned URL, then register it in the media table. */
export function useUploadMedia() {
  const generateUploadUrl = useAction(api.media.generateUploadUrl)
  const createMedia = useMutation(api.media.create)

  return async (file: File, alt: string, dims: { w: number; h: number } | null) => {
    const { uploadUrl, key } = await generateUploadUrl({ contentType: file.type })
    const controller = new AbortController()
    const timer = globalThis.setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS)
    let res: Response
    try {
      res = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
        signal: controller.signal,
      })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error('Upload timed out after 60s')
      }
      throw err
    } finally {
      globalThis.clearTimeout(timer)
    }
    if (!res.ok) throw new Error('Upload to storage failed')
    return await createMedia({
      r2Key: key,
      filename: file.name,
      contentType: file.type,
      size: file.size,
      alt,
      width: dims?.w,
      height: dims?.h,
    })
  }
}
