"use client"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontalIcon } from "lucide-react";
import { EmployeeAttendance } from "../types/attendance-types";
import { ActionPropsAttendance, AttendanceActions, type AttendanceSessionState } from "../types/actions";
import { useState } from "react";
import { useAttendanceActions } from "../hooks/useAttendanceActions";
import AttendanceActionDialog from "./AttendanceActionDialog";
import { OvertimeStatus } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";

type Props = {
  attendanceLog: EmployeeAttendance
  selectedDate: Date
  disabled?: boolean
  actions: ActionPropsAttendance[]
  onAttendanceChanged: (employeeId: EmployeeAttendance["employeeId"], date: Date, state: AttendanceSessionState) => void
}
export default function Actions({attendanceLog, selectedDate, disabled, actions, onAttendanceChanged}: Props) {
  const [open, setOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<ActionPropsAttendance | null>(null);

  function handleAction(action: ActionPropsAttendance) {
    setSelectedAction(action);
    setOpen(true);
  }

  const handleConfirm = async (
    attendanceLog: EmployeeAttendance,
    action: ActionPropsAttendance,
    reason: string,
    extra?: { timeIn?: Date; timeOut?: Date }
    ) => {
      if (isPending) return;

      const timeIn = extra?.timeIn?.toISOString();
      const timeOut = extra?.timeOut?.toISOString();

      const actionHandlers = {
        [AttendanceActions.ADD_ATTENDANCE]: () => 
          addAttendance.mutateAsync({
            id: attendanceLog.attendanceId,
            employeeId: attendanceLog.employeeId,
            status: attendanceLog.status,
            timeIn,
            timeOut,
            reason
          }
        ),

        [AttendanceActions.MARK_ABSENT]: () => 
          markAbsent.mutateAsync({
            id: attendanceLog.attendanceId,
            employeeId: attendanceLog.employeeId,
            status: attendanceLog.status,
            reason
          }
        ),

        [AttendanceActions.OVERRIDE_ATTENDANCE]: () => 
          overrideAttendance.mutateAsync({
            id: attendanceLog.attendanceId,
            employeeId: attendanceLog.employeeId,
            status: attendanceLog.status,
            timeIn,
            timeOut,
            reason
          }
        ),

        [AttendanceActions.APPROVE_OVERTIME]: () => 
          updateOvertimeRequest.mutateAsync({
            id: attendanceLog.attendanceId,
            employeeId: attendanceLog.employeeId,
            overtimeStatus: OvertimeStatus.APPROVED,
            reason
          }
        ),

        [AttendanceActions.REJECT_OVERTIME]: () => 
          updateOvertimeRequest.mutateAsync({
            id: attendanceLog.attendanceId,
            employeeId: attendanceLog.employeeId,
            overtimeStatus: OvertimeStatus.REJECTED,
            reason
          }
        ),
      };

      try {
        await actionHandlers[action.targetAction]();
        if (action.targetAction === AttendanceActions.MARK_ABSENT) {
          onAttendanceChanged(attendanceLog.employeeId, selectedDate, "markedAbsent");
        } else if (action.targetAction === AttendanceActions.OVERRIDE_ATTENDANCE) {
          onAttendanceChanged(attendanceLog.employeeId, selectedDate, "overridden");
        }
        setOpen(false);
      } catch {
        // The mutation hook displays the error; retain the previous row state.
      }
    }

  const {overrideAttendance, markAbsent, addAttendance, updateOvertimeRequest} = useAttendanceActions();
    
  const isPending = 
    overrideAttendance.isPending || markAbsent.isPending || addAttendance.isPending || updateOvertimeRequest.isPending;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8" disabled={disabled}>
            <MoreHorizontalIcon />
            <span className="sr-only">Open Menu</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {actions.map((action, idx) => {
            const Icon = action.icon;

            return (
            <div key={action.targetAction}>
              <DropdownMenuItem
                onClick={() => handleAction(action)}
                className={`
                  ${action.variant === "destructive"
                    ? "text-red-500 focus:text-red-500 focus:bg-red-100 dark:focus:bg-red-200"
                    : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  {Icon && (
                    <Icon className={`w-4 h-4 ${action.variant === "destructive"
                    ? "text-red-500"
                    : ""}`}
                  />
                  )}             
                  <span>{action.label}</span>
                </div>
              </DropdownMenuItem>
              {idx !== actions.length - 1 && <DropdownMenuSeparator />}
            </div>
          )
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <AttendanceActionDialog
        key={`${attendanceLog.attendanceId}-${selectedDate.toDateString()}-${selectedAction?.targetAction}-${open}`}
        open={open}
        setOpen={setOpen}
        attendanceLog= {attendanceLog}
        selectedDate={selectedDate}
        action={selectedAction}
        onConfirm={handleConfirm}
        isPending={isPending}
      />
    </>
  )
}
