import { ReportsSummary } from "../types/reports";
import CardContainerRequests from "@/components/shared/CardContainerRequests";
import { CardLayoutV2 } from "@/components/shared/CardLayoutV2";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";
import { CalendarCheck, Calendar1, PhilippinePeso, Wallet } from "lucide-react";

type LeaveCardsProps = {
  data?: ReportsSummary;
  isLoading?: boolean;
  hasError?: boolean;
  summaryYear: number;
  summaryMonth: number;
  onSummaryYearChange: (year: number) => void;
  onSummaryMonthChange: (month: number) => void;
};

export default function ReportsCards({
  data,
  isLoading,
  hasError = false,
  summaryYear,
  summaryMonth,
  onSummaryYearChange,
  onSummaryMonthChange,
}: LeaveCardsProps) {
  const normalizedAttendanceRate = (() => {
    const rate = data?.attendanceRate ?? 0;
    return rate <= 1 ? rate * 100 : rate;
  })();

  const summaryPeriodLabel = new Date(summaryYear, summaryMonth, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" },
  );

  const cards = [
    {
      title: "Attendance Rate",
      value: Math.round(normalizedAttendanceRate),
      desc: "Attendance rate for the month",
      suffix: "%",
      icon: <CalendarCheck />,
    },
    {
      title: "Leave Used",
      value: data?.leaveDays,
      desc: "Leave used within the month",
      icon: <Calendar1 />,
    },
    {
      title: "Cash Advanced",
      value: data?.totalCashAdvance,
      desc: "Total advances for the month",
      showDec: true,
      icon: <PhilippinePeso />,
    },
    {
      title: "Total Reimbursed",
      value: data?.totalReimbursement,
      desc: "Total reimbursement for the month",
      showDec: true,
      icon: <Wallet />,
    },
  ];

  return (
    <CardContainerRequests
      header={
        <div className="mb-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-base font-semibold md:text-lg">Reports Summary</h2>
              <p className="text-sm text-muted-foreground">
                Your monthly employment activity and benefits overview.
              </p>
              <p className="text-sm text-muted-foreground">
                Summary for {summaryPeriodLabel}.
              </p>
            </div>
            <MonthYearPicker
              year={summaryYear}
              month={summaryMonth}
              onYearChange={onSummaryYearChange}
              onMonthChange={onSummaryMonthChange}
            />
          </div>

          {hasError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              Unable to load the reports summary for the selected period.
            </div>
          )}
        </div>
      }
      gridClassName="grid-cols-2 gap-3 md:grid-cols-4"
    >
      {!hasError && cards.map((c) => (
        <CardLayoutV2
          key={c.title}
          title={c.title}
          dataCount={c.value ?? 0}
          isLoading={isLoading}
          description={c.desc}
          showDecimal={c.showDec}
          valueSuffix={c.suffix}
          icon={c.icon}
          iconTone="blue"
        />
      ))}
    </CardContainerRequests>
  );
}
