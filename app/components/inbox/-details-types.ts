export interface InboxDetailsControls {
  feedbacks: { id: string; slug: string; title: string; status: string }[]
  busy: boolean
  hasMore: boolean
}

export interface InboxDetailsEvents {
  priority: [value: string]
  feedback: [slug: string]
  more: []
}
