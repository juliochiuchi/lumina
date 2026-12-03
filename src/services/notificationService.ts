import { supabase } from '@/utils/supabase'
import { logService } from '@/services/logService'

export type NotifyCouncilPayload = {
  month: string
  year: string | number
  platformUrl?: string
  cashFlowName?: string
}

export type NotifyCouncilResult = {
  sent: number
  failed: number
  recipients: number
}

export const notificationService = {
  async notifyCouncil(payload: NotifyCouncilPayload): Promise<NotifyCouncilResult> {
    const { data, error } = await supabase.functions.invoke<NotifyCouncilResult>(
      'send-month-notification',
      {
        body: {
          ...payload,
          platformUrl: payload.platformUrl ?? window.location.origin,
        },
      },
    )

    if (error) {
      throw error
    }

    void logService.record({
      action: 'notify',
      entity: 'notification',
      description: `Notificou o conselho sobre ${payload.month}/${payload.year}`,
      metadata: { month: payload.month, year: payload.year, sent: data?.sent, recipients: data?.recipients },
    })

    return data as NotifyCouncilResult
  },
}
