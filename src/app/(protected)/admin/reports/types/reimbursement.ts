import { AccountInfo } from "@/features/account-management/types/account";

export interface EmployeeReimbursementReport {
    employeeId: AccountInfo["employeeId"];
    firstname: AccountInfo["firstname"];
    lastname: AccountInfo["lastname"];
    totalAmountReimbursed: number;
}

// Backend response: pagination fields are top-level, not nested under `meta`.
export type EmployeesReimbursementReportsResponse = {
    records: EmployeeReimbursementReport[];
    page: number;
    limit: number;
    total: number;
};

export type EmployeesReimbursementReports = {
    records: EmployeeReimbursementReport[];
    meta: {
        page: number;
        limit: number;
        total: number;
    };
};
