import {
  AttendanceStatus,
  AttendanceSummaryResponse,
  AttendanceStatusResponse,
  AttendanceLogsResponse,
} from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";

export const mockAttendanceStatus: AttendanceStatusResponse = {
  status: AttendanceStatus.COMPLETED,
  canTimeIn: false,
  isLate: false,
  isUndertime: false,
  timeIn: "2026-04-20T08:30:00.000Z",
  timeOut: "2026-04-20T17:30:00.000Z",
  timeInLocation: "Manila HQ",
  timeOutLocation: "Manila HQ",
  timeInImage: "/assets/mock/timein-1.jpg",
  timeOutImage: "/assets/mock/timeout-1.jpg",
  isChanged: false,
  changes: {
    adminFirstname: "",
    adminLastname: "",
    timestamp: "",
    reason: "",
  },
};

export const mockAttendanceLogs: AttendanceLogsResponse = {
  logs: [
    {
      id: "ATT-1001",
      employeeId: "EMP-1001",
      date: "2026-04-20",
      timeIn: { timestamp: "2026-04-20T08:30:00.000Z" },
      timeOut: { timestamp: "2026-04-20T17:30:00.000Z" },
      status: AttendanceStatus.COMPLETED,
      totalHours: 8,
    },
    {
      id: "ATT-1002",
      employeeId: "EMP-1001",
      date: "2026-04-19",
      timeIn: { timestamp: "2026-04-19T08:30:00.000Z" },
      timeOut: { timestamp: "2026-04-19T17:30:00.000Z" },
      status: AttendanceStatus.COMPLETED,
      overtimeStatus: "NONE",
      totalHours: 8,
      isChanged: true,
      changes: {
        adminFirstname: "Jessa",
        adminLastname: "Gozun",
        timestamp: "2026-04-20T09:00:00.000Z",
        reason: "Corrected recorded time.",
      },
    },
  ],
  meta: {
    page: 1,
    limit: 10,
    total: 2,
  },
};

export function getMockAttendanceLogs(year: number, month: number) {
  return mockAttendanceLogs.logs.filter((log) => {
    const date = new Date(log.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

export function getMockAttendanceSummary(year: number, month: number): AttendanceSummaryResponse {
  const logs = getMockAttendanceLogs(year, month);

  return {
    totalLogs: logs.length,
    totalWorkedHours: logs.reduce((hours, log) => hours + (log.totalHours ?? 0), 0),
    presentDays: logs.filter((log) => log.status === AttendanceStatus.COMPLETED).length,
    // The mock records have no overtime-hour field to accumulate.
    accumulatedOvertime: 0,
  };
}
