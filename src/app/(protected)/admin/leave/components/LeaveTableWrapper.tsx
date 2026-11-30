"use client"
import SearchBar from "@/components/shared/SearchBar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { format } from "date-fns";
import FilterButtons from "./LeaveFilterButtons";
import AttendanceTable from "./LeaveTable";
import LeaveCards from "./LeaveCards";
import { useLeaveStats } from "../hooks/useLeaveStats";
import { LeaveStatusFilter } from "../types/leave";
import { useEmployeesLeaveRequests } from "../hooks/useEmployeesLeaveRequests";
import LeaveBalances from "./LeaveBalances";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";

export default function LeaveTableWrapper() {
    const today = new Date();
    const limit = 10;
    const [searchTerm, setSearchTerm] = useState("");
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<LeaveStatusFilter>(LeaveStatusFilter.ALL);

    const selectedPeriodLabel = format(new Date(year, month, 1), "MMMM yyyy");

    const {data: leaveStats } = useLeaveStats(month, year);
    const {data: leaveRequests, error, isLoading, isFetching } = useEmployeesLeaveRequests({page, limit, filter, month, year})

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

    const handleFilterChange = (nextFilter: LeaveStatusFilter) => {
        setFilter(nextFilter);
        resetPage();
    };

    const handleSearchChange = (nextSearchTerm: string) => {
        setSearchTerm(nextSearchTerm);
        resetPage();
    };

    return ( 
        <div className="space-y-4 md:space-y-6 lg:space-y-8">
        <LeaveCards data={leaveStats} />
        <Card className="space-y-4">
            <CardHeader>
                <CardTitle className="md:text-lg">
                    Leave Records
                </CardTitle>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <CardDescription className="md:text-base">This shows monthly leave requests</CardDescription>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <MonthYearPicker
                            year={year} 
                            month={month} 
                            onYearChange={handleYearChange}
                            onMonthChange={handleMonthChange}
                        />

                        <SearchBar value={searchTerm} onChange={handleSearchChange} />
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4 space-y-2">
                <FilterButtons filter={filter} onFilterChange={handleFilterChange}/>
                <AttendanceTable
                    data={leaveRequests}
                    error={error}
                    isLoading={isLoading}
                    isFetching={isFetching}
                    page={page}
                    setPage={setPage}
                    searchTerm={searchTerm}
                    dateLabel={selectedPeriodLabel}
                />
            </CardContent>
        </Card>

        <LeaveBalances />
        </div>
    )
}