import CardContainerRequests from "@/components/shared/CardContainerRequests"
import { CardLayoutV2 } from "@/components/shared/CardLayoutV2"
import { AttendanceSummaryResponse, } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType"
import { CalendarDays, Clock, CheckCircle, Timer } from "lucide-react"

type AttendanceCardsProps = {
    data?: AttendanceSummaryResponse;
    isLoading?: boolean;
    hasError?: boolean;
    month: number;
    year: number;
}

export default function AttendanceCards({ data, isLoading, hasError, month, year }: AttendanceCardsProps) {
    const periodLabel = new Date(year, month, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
    const cards = [
        { title: "Total Logs", value: data?.totalLogs, icon: <CalendarDays /> },
        { title: "Hours Worked", value: data?.totalWorkedHours, icon: <Clock /> },
        { title: "Present Days", value: data?.presentDays, icon: <CheckCircle /> },
        { title: "Accumulated Overtime", value: data?.accumulatedOvertime, icon: <Timer /> },
    ]

    return (
        <CardContainerRequests
            showTitle
            title="Attendance Summary"
            description={periodLabel}
            header={hasError ? (
                <div className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold md:text-lg">Attendance Summary</h2>
                        <p className="text-sm text-muted-foreground">{periodLabel}</p>
                    </div>
                    <p role="alert" className="text-sm text-destructive">
                        Unable to load the attendance summary for this month.
                    </p>
                </div>
            ) : undefined}
            gridClassName="grid-cols-2 gap-3 md:grid-cols-4"
        >
            {!hasError && cards.map((card) => (
                <CardLayoutV2
                    key={card.title}
                    title={card.title}
                    dataCount={card.value ?? 0}
                    isLoading={isLoading}
                    icon={card.icon}
                    iconTone="blue"
                />
            ))}
        </CardContainerRequests>
    )
}
