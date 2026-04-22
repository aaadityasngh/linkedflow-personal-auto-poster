import cron from 'node-cron'
import { addLog } from './db.js'
import { runDuePublishing } from './postingService.js'

let task

export function startCron() {
  if (task) return task

  task = cron.schedule('* * * * *', async () => {
    try {
      const result = await runDuePublishing()
      if (result?.posted) {
        await addLog('Cron completed a scheduled post.', {
          postId: result.posted.id,
          result: 'posted',
        })
      }
    } catch {
      // Failures are already logged with the post id by the posting service.
    }
  })

  return task
}
