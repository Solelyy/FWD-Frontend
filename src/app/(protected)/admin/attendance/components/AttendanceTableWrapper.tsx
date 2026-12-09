"use client"

import SearchBar from "@/components/shared/SearchBar";
import DatePicker from "./DatePicker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { format } from "date-fns";
import FilterButtons from "./FilterButtons";
import AttendanceTable from "./AttendanceTable";
import { useEmployeeAttendance } from "../hooks/useEmployeesAttendance";
import { AttendanceStatusFilter } from "../types/attendance-types";
import { useAttendanceStats } from "../hooks/useAttendanceStats";
import AttendanceCards from "./AttendanceCards";
import type { EmployeeAttendance } from "../types/attendance-types";
import type { AttendanceSessionState } from "../types/actions";

export default function AttendanceTableWrapper() {
    const today = new Date();
    const [searchTerm, setSearchTerm] = useState("");
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());
    const [day, setDay] = useState(today.getDate());
    const [page, setPage] = useState(1);
    // Mutation feedback while the query still has stale data; fetched isChanged
    // supplies the classification after reload.
    const [attendanceStateByDate, setAttendanceStateByDate] = useState<Record<string, ReadonlyMap<string, AttendanceSessionState>>>({});
    const limit = 10;

    const [filter, setFilter] = useState<AttendanceStatusFilter>(AttendanceStatusFilter.ALL);
    const selectedDate = new Date(year, month, day);
    const selectedDateLabel = format(selectedDate, "PP");
    const selectedDateKey = format(selectedDate, "yyyy-MM-dd");

    const handleAttendanceChanged = (employeeId: EmployeeAttendance["employeeId"], date: Date, state: AttendanceSessionState) => {
        const dateKey = format(date, "yyyy-MM-dd");
        setAttendanceStateByDate((previous) => {
            const employeeStates = new Map(previous[dateKey]);
            employeeStates.set(employeeId, state);
            return { ...previous, [dateKey]: employeeStates };
        });
    };

    const {data, isLoading, isFetching, isPlaceholderData, error} = useEmployeeAttendance({page, limit, year, month, day, filter});
    const {data: attendanceStats, isLoading: attendanceStats_isLoading} = useAttendanceStats(day, month, year)

    // Changing any query criterion invalidates the current page.
    const resetPage = () => setPage(1);

    const handleYearChange = (nextYear: number) => {
        setYear(nextYear);
        resetPage();
    };

    const handleMonthChange = (nextMonth: number) => {
        setMonth(nextMonth);
        resetPage();
    };

    const handleDayChange = (nextDay: number) => {
        setDay(nextDay);
        resetPage();
    };

    const handleFilterChange = (nextFilter: AttendanceStatusFilter) => {
        setFilter(nextFilter);
        resetPage();
    };

    const handleSearchChange = (nextSearchTerm: string) => {
        setSearchTerm(nextSearchTerm);
        resetPage();
    };

    return ( 
        <div className="space-y-4 md:space-y-6 lg:space-y-8">
        <AttendanceCards data={attendanceStats}/>
        <Card className="space-y-4">
            <CardHeader>
                <CardTitle className="md:text-lg">
                    Attendance Records
                </CardTitle>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <CardDescription className="md:text-base"> This is the daily attendance of employees</CardDescription>
                    <div className="flex gap-2">
                        <DatePicker
                            year={year}
                            month={month}
                            day={day}
                            onYearChange={handleYearChange}
                            onMonthChange={handleMonthChange}
                            onDayChange={handleDayChange}
                        />
                        <SearchBar value={searchTerm} onChange={handleSearchChange} />
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4 space-y-2">
                <FilterButtons filter={filter} onFilterChange={handleFilterChange}/>
                <AttendanceTable
                    data={data}
                    selectedDate={selectedDate}
                    error={error}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    isPlaceholderData={isPlaceholderData}
                    page={page}
                    setPage={setPage}
                    searchTerm={searchTerm}
                    dateLabel={selectedDateLabel}
                    attendanceSessionStates={attendanceStateByDate[selectedDateKey]}
                    onAttendanceChanged={handleAttendanceChanged}
                />
            </CardContent>
        </Card>
        </div>
    )
}
