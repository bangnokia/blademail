import type { Message, SpamReport } from '../mygo'
export type { Attachment, SpamReport } from '../mygo'

export interface Email extends Message {
  id: string
  date: Date
  code: string
  magic: string
  missingAlt: number
  links: EmailLink[]
  spamReport?: SpamReport
}

export interface EmailLink {
  url: string
  status: 'ok' | 'error' | 'pending'
}
