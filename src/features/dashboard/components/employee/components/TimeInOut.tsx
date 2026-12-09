"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { formatTime, getTodayFormatted } from "@/lib/util/date-format";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import PermissionDialog from "@/app/(protected)/employee/attendance/submit-attendance/components/PermissionDialog";
import { AttendanceStatus, AttendanceType, OvertimeStatus } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";
import { useAttendance } from "@/app/(protected)/employee/attendance/get-attendance/hooks/useAttendance";
import { ViewDialog } from "./ViewDialog";
import { isOvertimeApi } from "@/app/(protected)/employee/attendance/submit-attendance/api/isOvertimeApi";
import { toast } from "sonner";

const attendanceIndicatorStyles = {
    onTime: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300",
    late: "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-300",
    undertime: "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300",
};

const indicatorClassName = "inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium";

export default function TimeinOut() {
    const [ open, setOpen ] = useState(false);
    const [ attendanceType, setAttendanceType ] = useState<AttendanceType>();
    const {data: attendance, isLoading, error} = useAttendance();
    const [ isViewDialogOpen, setViewDialogOpen ] = useState(false);

    const handleTimeIn = () => {
        setOpen(true)
        setAttendanceType(AttendanceType.TIME_IN);
    }

    const handleTimeOut = async () => {
        try {
            const response = await isOvertimeApi();

            if (!response.canTimeOut) {
                toast.error("You just timed in. Cannot time out yet.");
                return;
            }

            setAttendanceType(AttendanceType.TIME_OUT);
            setOpen(true);

        } catch (error) {
            toast.error("Failed to check overtime status.");
        }
    };

    const handleViewTimein = () => {
        setViewDialogOpen(true);
        setAttendanceType(AttendanceType.TIME_IN);
    }
    
    const handleViewTimeout = () => {
        setViewDialogOpen(true);
        setAttendanceType(AttendanceType.TIME_OUT);
    }

    const overtimeFormattedText: Record<OvertimeStatus, string> ={
        [OvertimeStatus.APPROVED]: "Overtime Approved",
        [OvertimeStatus.PENDING]: "Overtime Pending",
        [OvertimeStatus.REJECTED]: "Overtime Rejected"
    }

    const attendanceText = attendance?.status === AttendanceStatus.COMPLETED 
    ? "Overridden by Admin" 
    : AttendanceStatus.NO_RECORD 
    ? "Marked Absent by Admin"
    : "Updated by Admin";

    return (
        <>
        <div className="flex flex-col flex-1">
            <Card className="flex h-full flex-col border-border/70 shadow-xs">
                <CardHeader className="border-b">
                    <CardTitle className="text-base lg:text-lg">My Attendance Today</CardTitle>
                    <CardDescription className="flex items-center gap-2 text-sm font-normal lg:text-base">
                        <Calendar size={18}/>
                        {getTodayFormatted()}
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-4 pt-5 lg:gap-5">
                    <div className="flex w-full gap-4 justify-between">
                        <div className="w-full">
                            <Button className="w-full lg:h-11 lg:text-base" 
                            onClick={handleTimeIn}
                            disabled={
                                attendance?.canTimeIn === false ||
                                attendance?.status === AttendanceStatus.COMPLETED ||
                                (attendance?.status === AttendanceStatus.IN_PROGRESS && !attendance?.canTimeIn) ||
                                attendance?.status === AttendanceStatus.SUSPENDED ||
                                attendance?.status === AttendanceStatus.ON_LEAVE
                            }>
                                Time In
                            </Button>
                        </div>

                        <div className="w-full">
                            <Button className="w-full lg:h-11 lg:text-base" 
                            onClick={handleTimeOut}
                            disabled={
                                attendance?.status === AttendanceStatus.NO_RECORD || 
                                attendance?.status ===AttendanceStatus.COMPLETED  ||
                                attendance?.status === AttendanceStatus.ON_LEAVE ||
                                attendance?.status === AttendanceStatus.SUSPENDED }
                            >
                                Time Out
                            </Button>
                        </div>
                    </div> 


                    <div className="rounded-xl border p-3 lg:p-4">
                        <div className="flex justify-between">
                            <CardDescription className="lg:text-base">Time In</CardDescription>  
                            <Button size="xs" className="px-4 lg:h-8 lg:px-5 lg:text-sm" 
                            variant="outline" onClick={handleViewTimein}>
                                View
                            </Button>
                        </div>
                        
                        <p className="flex flex-wrap items-center gap-2 text-md font-normal lg:text-lg">
                            {attendance?.timeIn ? (
                                <>
                                    <span>{formatTime(attendance.timeIn)}</span>
                                    {attendance.isChanged ? (
                                        <span>({attendanceText})</span>
                                    ) : (
                                        <span className={`${indicatorClassName} ${attendance.isLate ? attendanceIndicatorStyles.late : attendanceIndicatorStyles.onTime}`}>
                                            {attendance.isLate ? "Late" : "On Time"}
                                        </span>
                                    )}
                                </>
                            ) : (
                                "No time in yet"
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border p-3 lg:p-4">
                        <div className="flex justify-between">
                            <CardDescription className="lg:text-base">Time Out</CardDescription>  
                            <Button size="xs" className="px-4 lg:h-8 lg:px-5 lg:text-sm" 
                            variant="outline" onClick={handleViewTimeout}>
                                View
                            </Button>
                        </div>
                        
                        <p className="flex flex-wrap items-center gap-2 text-md font-normal lg:text-lg">
                            {attendance?.timeOut ? (
                                <>
                                    <span>{formatTime(attendance.timeOut)}</span>
                                    {attendance.isChanged ? (
                                        <span>({attendanceText})</span>
                                    ) : attendance.isUndertime ? (
                                        <span className={`${indicatorClassName} ${attendanceIndicatorStyles.undertime}`}>
                                            Undertime
                                        </span>
                                    ) : attendance.overtimeStatus ? (
                                        <span>({overtimeFormattedText[attendance.overtimeStatus]})</span>
                                    ) : (
                                        <span className={`${indicatorClassName} ${attendanceIndicatorStyles.onTime}`}>
                                            On Time
                                        </span>
                                    )}
                                </>
                            ) : (
                                "No time out yet"
                            )}
                        </p>
                    </div>   
                </CardContent>
            </Card>
        </div>

        <PermissionDialog setOpen={setOpen} open={open} attendanceType={attendanceType} />
        <ViewDialog open={isViewDialogOpen} setOpen={setViewDialogOpen} 
            attendanceType={attendanceType} 
            timeInLocation={attendance?.timeInLocation}
            timeOutLocation={attendance?.timeOutLocation}
            timeInImage={attendance?.timeInImage}
            timeOutImage={attendance?.timeOutImage}
            isChanged={attendance?.isChanged}
            changes = {attendance?.changes}
            status={attendance?.status}
        />
        </>
    );
}
