import { AttendanceSummaryResponse } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";
import { getMockAttendanceSummary } from "../mock-data/attendance";

export async function getAttendanceSummaryApi(month:number, year:number) : Promise<AttendanceSummaryResponse>{
    if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
        return getMockAttendanceSummary(year, month);
    }

    const endpoint = `/api/employee/attendance-summary?year=${year}&month=${month+1}`
    const response = await fetch(`${endpoint}`, {
        method: "GET",
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error ("Cannot fetch summary report for this month.")
    }
    const result = await response.json();
    console.log("Fetch summary: ", result);
    
    return result;
}
