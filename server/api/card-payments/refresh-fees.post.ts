import { defineEventHandler, readBody } from 'h3'
import { requirePermission } from '~/server/utils/api/guards'
import { refreshCardFees } from '~/server/utils/cardPayments'
import { CARD_NOT_CONFIGURED_ERROR, isCardConfigured } from '~/server/utils/sumup'

export default defineEventHandler(async (event) => {
  const current = await requirePermission(event, 'cash_register.manage')
  if (!current.ok) return current
  if (!isCardConfigured()) return { ok: false, error: CARD_NOT_CONFIGURED_ERROR }

  const body = await readBody(event)
  const eventId = Number(body?.event_id)
  if (!Number.isInteger(eventId) || eventId <= 0) return { ok: false, error: 'Missing eventId' }
  const afterId = Number(body?.after_id ?? 0)
  if (!Number.isInteger(afterId) || afterId < 0) return { ok: false, error: 'Invalid afterId' }

  return { ok: true, ...(await refreshCardFees(eventId, afterId)) }
})
