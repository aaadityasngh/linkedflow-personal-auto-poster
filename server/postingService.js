import {
  addLog,
  getDuePendingPost,
  getNextActionablePost,
  getPostById,
  getSettings,
  hasPostedToday,
  updatePostById,
} from './db.js'
import { publishToLinkedIn } from './linkedinAutomation.js'

let isPublishing = false

function publicError(error) {
  return error instanceof Error ? error.message : 'Publishing failed.'
}

export function getPublishingState() {
  return { isPublishing }
}

export async function publishPostById(postId, { manual = false } = {}) {
  if (isPublishing) {
    return { skipped: true, reason: 'A LinkedIn post is already being published.' }
  }

  const post = await getPostById(postId)
  if (!post) {
    throw new Error('Post not found.')
  }

  isPublishing = true
  await updatePostById(post.id, { status: 'posting' })
  await addLog(`${manual ? 'Manual' : 'Scheduled'} publish started.`, {
    postId: post.id,
    result: 'posting',
  })

  try {
    const settings = await getSettings()
    await publishToLinkedIn(post.content, settings)
    const postedAt = new Date().toISOString()
    const updated = await updatePostById(post.id, {
      status: 'posted',
      posted_at: postedAt,
    })
    await addLog('LinkedIn post published successfully.', {
      postId: post.id,
      result: 'posted',
    })
    return { posted: updated }
  } catch (error) {
    await updatePostById(post.id, { status: 'failed' })
    await addLog(`LinkedIn publish failed: ${publicError(error)}`, {
      postId: post.id,
      result: 'failed',
    })
    throw error
  } finally {
    isPublishing = false
  }
}

export async function runDuePublishing({ manual = false, postId = null } = {}) {
  if (isPublishing) {
    return { skipped: true, reason: 'A LinkedIn post is already being published.' }
  }

  if (!manual && (await hasPostedToday())) {
    return { skipped: true, reason: 'One post has already been published today.' }
  }

  const post = postId
    ? await getPostById(postId)
    : manual
      ? await getNextActionablePost()
      : await getDuePendingPost()

  if (!post) {
    return { skipped: true, reason: manual ? 'No pending or failed posts are available.' : 'No due posts are ready.' }
  }

  return publishPostById(post.id, { manual })
}
