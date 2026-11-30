"use client";

import SearchBar from "@/components/shared/SearchBar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import { useState } from "react";
import FilterButtons from "@/app/(protected)/admin/leave/components/LeaveFilterButtons";
import ReimbursementTable from "./ReimbursementTable";
import ReimbursementCard from "./ReimbursementCard";
import { useEmployeesReimbursementSummary } from "../hooks/useEmployeesReimbursementSummary";
import { useEmployeesReimbursementRequests } from "../hooks/useEmployeesReimbursementRequests";
import { LeaveStatusFilter } from "../../leave/types/leave";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";

export default function ReimbursementTableWrapper() {
  const [searchTerm, setSearchTerm] = useState("");
  const today = new Date();
  const limit = 10;
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<LeaveStatusFilter>(
    LeaveStatusFilter.ALL,
  );

  const selectedPeriodLabel = format(new Date(year, month, 1), "MMMM yyyy");

  const { data: summary } = useEmployeesReimbursementSummary(month, year);
  const { data, isLoading, isFetching, error } = useEmployeesReimbursementRequests({
    page,
    year,
    month,
    filter,
    limit,
  });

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
      <ReimbursementCard data={summary} />

      <Card className="space-y-4">
        <CardHeader>
          <CardTitle className="md:text-lg">Reimbursement Records</CardTitle>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CardDescription className="md:text-base">
              {" "}
              This shows monthly reimbursement requests{" "}
            </CardDescription>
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
          <FilterButtons filter={filter} onFilterChange={handleFilterChange} />
          <ReimbursementTable
            data={data}
            page={page}
            isLoading={isLoading}
            isFetching={isFetching}
            setPage={setPage}
            searchTerm={searchTerm}
            dateLabel={selectedPeriodLabel}
            error={error}
          />
        </CardContent>
      </Card>
    </div>
  );
}
