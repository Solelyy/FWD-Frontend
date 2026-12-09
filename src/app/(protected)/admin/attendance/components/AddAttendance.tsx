"use client";

import { useState } from "react";
import { TimePicker } from "@/components/shared/TimePicker";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

type AddAttendanceProps = {
    initialTimeIn?: Date;
    initialTimeOut?: Date;
    showDates?: boolean;
    onTimesChange?: (times: { timeIn?: Date; timeOut?: Date }) => void;
};

export default function AddAttendance({ initialTimeIn, initialTimeOut, showDates = false, onTimesChange }: AddAttendanceProps) {
    const [timeIn, setTimeIn] = useState<Date | undefined>(initialTimeIn ?? new Date());
    const [timeOut, setTimeOut] = useState<Date | undefined>(initialTimeOut ?? new Date());

    const handleTimeInChange = (nextDate: Date | undefined) => {
        setTimeIn(nextDate);
        onTimesChange?.({ timeIn: nextDate, timeOut });
    };

    const handleTimeOutChange = (nextDate: Date | undefined) => {
        setTimeOut(nextDate);
        onTimesChange?.({ timeIn, timeOut: nextDate });
    };

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
                <Label htmlFor="time-in" className="text-sm font-medium">
                    Time In
                </Label>
                {showDates && timeIn && <span className="text-xs text-muted-foreground">{format(timeIn, "PP")}</span>}
                <div id="time-in">
                    <TimePicker date={timeIn} setDate={handleTimeInChange} />
                </div>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="time-out" className="text-sm font-medium">
                    Time Out
                </Label>
                {showDates && timeOut && <span className="text-xs text-muted-foreground">{format(timeOut, "PP")}</span>}
                <div id="time-out">
                    <TimePicker date={timeOut} setDate={handleTimeOutChange} />
                </div>
            </div>
        </div>
    );
}
