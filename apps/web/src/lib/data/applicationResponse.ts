import type { AidApplicationRecord } from "@/lib/data/store";

/** 审批 API 返回给客户端的字段（不含完整 payload） */
export function applicationActionPayload(
  r: AidApplicationRecord
): Pick<
  AidApplicationRecord,
  | "id"
  | "channel"
  | "status"
  | "reviewerId"
  | "reviewNote"
  | "submittedAt"
  | "reviewedAt"
  | "auditCalledAt"
> {
  return {
    id: r.id,
    channel: r.channel,
    status: r.status,
    reviewerId: r.reviewerId,
    reviewNote: r.reviewNote,
    submittedAt: r.submittedAt,
    reviewedAt: r.reviewedAt,
    auditCalledAt: r.auditCalledAt,
  };
}
