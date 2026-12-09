import type { ReactNode } from "react";
import { CalendarDays, Clock, FileText, User, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDateTime, formatTableDate, formatTime } from "@/lib/util/date-format";
import { formatOvertimeText, formatStatusText, overtimeStatusStyle, statusStyles } from "@/app/(protected)/admin/attendance/types/status-format";
import type { AttendanceLog } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";

const badgeClassName = "inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-medium";

export function AttendanceStatusBadge({ status }: { status: AttendanceLog["status"] }) {
    const isKnownStatus = Object.prototype.hasOwnProperty.call(formatStatusText, status);

    return (
        <span className={`${badgeClassName} ${isKnownStatus ? statusStyles[status] : "border-border bg-muted text-muted-foreground"}`}>
            {isKnownStatus ? formatStatusText[status] : status?.replaceAll("_", " ") || "Unknown status"}
        </span>
    );
}

function DetailRow({ label, value, icon }: { label: string; value: ReactNode; icon: ReactNode }) {
    return (
        <div className="grid gap-2 p-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {icon}
                <span>{label}</span>
            </div>
            <div className="min-w-0 break-words text-sm font-medium sm:text-right">{value}</div>
        </div>
    );
}

type Props = {
    log: AttendanceLog | null;
    onOpenChange: (open: boolean) => void;
};

export default function AttendanceRecordDetailsDialog({ log, onOpenChange }: Props) {
    const adminName = [log?.changes?.adminFirstname?.trim(), log?.changes?.adminLastname?.trim()]
        .filter(Boolean).join(" ") || "Not available";
    const changedAt = log?.changes?.timestamp;
    const changedLabel = changedAt && !Number.isNaN(new Date(changedAt).getTime())
        ? formatDateTime(changedAt)
        : "Not available";
    const overtimeStatus = log?.overtimeStatus;
    const hasKnownOvertimeStatus = overtimeStatus && Object.prototype.hasOwnProperty.call(formatOvertimeText, overtimeStatus);

    return (
        <Dialog open={Boolean(log)} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] max-w-sm overflow-y-auto p-0 sm:max-w-lg">
                {log && (
                    <>
                        <DialogHeader className="border-b px-6 pb-5 pt-6">
                            <div className="flex items-start gap-3">
                                <div className="rounded-md border border-primary/20 bg-primary/10 p-2 text-primary">
                                    <FileText className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <div className="space-y-1">
                                    <DialogTitle className="text-xl">Attendance Details</DialogTitle>
                                    <DialogDescription>
                                        Review your attendance record for {formatTableDate(log.date)}.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-6 px-6 py-6">
                            <section className="space-y-3">
                                <h3 className="text-sm font-semibold text-foreground">Attendance record</h3>
                                <div className="divide-y rounded-lg border border-border/70">
                                    <DetailRow label="Date" icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} value={formatTableDate(log.date)} />
                                    <DetailRow label="Time in" icon={<Clock className="h-4 w-4" aria-hidden="true" />} value={formatTime(log.timeIn?.timestamp)} />
                                    <DetailRow label="Time out" icon={<Clock className="h-4 w-4" aria-hidden="true" />} value={formatTime(log.timeOut?.timestamp)} />
                                    <DetailRow label="Hours worked" icon={<Clock className="h-4 w-4" aria-hidden="true" />} value={log.totalHours != null ? `${log.totalHours}h` : "—"} />
                                    <DetailRow label="Status" icon={<FileText className="h-4 w-4" aria-hidden="true" />} value={<AttendanceStatusBadge status={log.status} />} />
                                    {overtimeStatus && overtimeStatus !== "NONE" && (
                                        <DetailRow
                                            label="Overtime"
                                            icon={<Clock className="h-4 w-4" aria-hidden="true" />}
                                            value={
                                                <span className={`${badgeClassName} ${hasKnownOvertimeStatus ? overtimeStatusStyle[overtimeStatus] : "border-border bg-muted text-muted-foreground"}`}>
                                                    {hasKnownOvertimeStatus ? formatOvertimeText[overtimeStatus] : overtimeStatus.replaceAll("_", " ")}
                                                </span>
                                            }
                                        />
                                    )}
                                </div>
                            </section>

                            {log.isChanged === true && (
                                <>
                                    <section className="space-y-3">
                                        <h3 className="text-sm font-semibold text-foreground">Change details</h3>
                                        <div className="rounded-lg bg-muted/30 p-4 text-sm">
                                            This attendance record was modified by an administrator.
                                        </div>
                                        <div className="divide-y rounded-lg border border-border/70">
                                            <DetailRow label="Admin" icon={<User className="h-4 w-4" aria-hidden="true" />} value={adminName} />
                                            <DetailRow label="Changed" icon={<Clock className="h-4 w-4" aria-hidden="true" />} value={changedLabel} />
                                        </div>
                                    </section>
                                    <section className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
                                            <h3 className="text-sm font-semibold text-foreground">Reason</h3>
                                        </div>
                                        <div className="max-h-40 overflow-auto rounded-lg bg-muted/30 p-4 text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                                            {log.changes?.reason?.trim() || "No reason provided"}
                                        </div>
                                    </section>
                                </>
                            )}
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
