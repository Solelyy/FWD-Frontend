import CardContainerRequests from "@/components/shared/CardContainerRequests"
import { CardLayoutV2 } from "@/components/shared/CardLayoutV2"
import { AttendanceSummaryResponse, } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType"
import { CalendarDays, Clock, CheckCircle, Timer } from "lucide-react"

type AttendanceCardsProps = {
    data?: AttendanceSummaryResponse;
    isLoading?: boolean;
}

export default function AttendanceCards({ data, isLoading }: AttendanceCardsProps) {
    const cards = [
        { title: "Total Logs", value: data?.totalLogs, icon: <CalendarDays /> },
        { title: "Hours Worked", value: data?.totalWorkedHours, icon: <Clock /> },
        { title: "Present Days", value: data?.presentDays, icon: <CheckCircle /> },
        { title: "Accumulated Overtime", value: data?.accumulatedOvertime, icon: <Timer /> },
    ]

    return (
        <CardContainerRequests showTitle title="Attendance Summary" gridClassName="grid-cols-2 gap-3 md:grid-cols-4">
            {cards.map((card) => (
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