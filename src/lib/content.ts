// Content shows publicly only after a teacher approves it, and nobody approves their own edit (CLAUDE.md).
export type Approvable = { approvedAt: Date | null; lastEditedById: string | null }

export const isApproved = (item: Approvable) => item.approvedAt !== null

export const canApprove = (item: Approvable, userId: string) => !isApproved(item) && item.lastEditedById !== userId
