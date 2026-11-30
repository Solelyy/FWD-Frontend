import { AccountInfo } from "@/features/account-management/types/account";

export interface EmployeeLeaveReport {
    employeeId: AccountInfo["employeeId"];
    firstname: AccountInfo["firstname"];
    lastname: AccountInfo["lastname"];
    leaveUsed: number;
    sickLeaveBalance: number;
    vacationLeaveBalance: number;
    accumulatedLeave: number;
}

// Backend response: pagination fields are top-level and there is no total.
export type EmployeesLeaveReportsResponse = {
    records: EmployeeLeaveReport[];
    page: number;
    limit: number;
};

export type EmployeesLeaveReports = {
    records: EmployeeLeaveReport[];
    meta: {
        page: number;
        limit: number;
    };
};
