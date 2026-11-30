import { AccountInfo } from "@/features/account-management/types/account"

export interface EmployeeBasicInfo {
    employeeId: AccountInfo["employeeId"];
    firstname: AccountInfo["firstname"];
    lastname: AccountInfo["lastname"];
}

export interface EmployeeAttendance extends EmployeeBasicInfo {
    presentDays: number;
    absentDays: number;
    late: number;
    undertime: number;
    overtimeHours: number;
    totalWorkingHours: number;
    totalPayableHours: number;
}

// Backend response: employees are returned under `employees`, not `records`.
export type EmployeeAttendancesResponse = {
    employees: EmployeeAttendance[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export type EmployeeAttendances = {
    records: EmployeeAttendance[];
    // The backend meta object is preserved as-is, including totalPages.
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages?: number;
    }
}
