// Keep real timestamps intact (including overnight check-outs). Some records
// contain time-only placeholders dated 1970; anchor only those to the selected day.
export function getOverrideInitialTime(timestamp: string | undefined, selectedDate: Date): Date {
    const parsed = timestamp ? new Date(timestamp) : new Date(NaN);

    if (Number.isNaN(parsed.getTime())) {
        return new Date(selectedDate);
    }

    if (parsed.getFullYear() === 1970) {
        return new Date(
            selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(),
            parsed.getHours(), parsed.getMinutes(), parsed.getSeconds(), parsed.getMilliseconds()
        );
    }

    return parsed;
}
