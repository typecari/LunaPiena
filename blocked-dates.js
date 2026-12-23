/**
 * Luna Piena - Blocked Dates Management
 * 
 * This file contains all blocked date ranges for the next 3 years.
 * Edit this file to add/remove blocked periods.
 * 
 * Format: { start: "YYYY-MM-DD", end: "YYYY-MM-DD" }
 * 
 * The start and end dates are INCLUSIVE (both days are blocked).
 */

const BlockedDates = {
    // Array of blocked date ranges
    ranges: [
        // 2026
        { start: "2026-02-20", end: "2026-02-25" },
        { start: "2026-03-02", end: "2026-03-10" },
        { start: "2026-03-25", end: "2026-03-31" },
        { start: "2026-04-05", end: "2026-04-26" },
        { start: "2026-05-14", end: "2026-06-13" },
        { start: "2026-07-24", end: "2026-08-03" },
        { start: "2026-08-19", end: "2026-08-31" },
        { start: "2026-09-18", end: "2026-09-20" },
        { start: "2026-09-30", end: "2026-10-03" },
        { start: "2026-10-16", end: "2026-10-18" },
        { start: "2026-11-14", end: "2026-12-07" },
        { start: "2026-12-12", end: "2026-12-12" },
        { start: "2026-12-18", end: "2026-12-31" },

        // 2027
        { start: "2027-01-01", end: "2027-01-11" },
        { start: "2027-01-13", end: "2027-01-19" },
        { start: "2027-01-20", end: "2027-01-25" },
        { start: "2027-02-03", end: "2027-02-17" },
        { start: "2027-02-18", end: "2027-02-22" },
        { start: "2027-03-17", end: "2027-03-21" },
        { start: "2027-03-22", end: "2027-03-28" },
        { start: "2027-05-28", end: "2027-06-07" },
        { start: "2027-07-01", end: "2027-07-11" },
        { start: "2027-09-01", end: "2027-09-06" },
        { start: "2027-11-22", end: "2027-12-10" },

        // 2028
        // Add your 2028 blocked dates here
        // { start: "2028-01-01", end: "2028-01-05" },
    ],

    /**
     * Parse "YYYY-MM-DD" (or a Date) as a LOCAL date at midnight.
     * Avoids the UTC shift that makes new Date("YYYY-MM-DD") land on the
     * previous day in US timezones.
     * @param {Date|string} d
     * @returns {Date}
     */
    parseLocal: function(d) {
        if (d instanceof Date) {
            return new Date(d.getFullYear(), d.getMonth(), d.getDate());
        }
        const [y, m, day] = String(d).split('-').map(Number);
        return new Date(y, m - 1, day);
    },

    /**
     * Check if a specific date is blocked
     * @param {Date|string} date - Date to check
     * @returns {boolean} - True if date is blocked
     */
    isBlocked: function(date) {
        const checkDate = this.parseLocal(date);

        for (const range of this.ranges) {
            const start = this.parseLocal(range.start);
            const end = this.parseLocal(range.end);
            end.setHours(23, 59, 59, 999);

            if (checkDate >= start && checkDate <= end) {
                return true;
            }
        }
        return false;
    },

    /**
     * Check if a date range overlaps with any blocked period
     * @param {Date|string} startDate - Start of range to check
     * @param {Date|string} endDate - End of range to check
     * @returns {boolean} - True if any overlap exists
     */
    hasOverlap: function(startDate, endDate) {
        const checkStart = this.parseLocal(startDate);
        const checkEnd = this.parseLocal(endDate);
        checkEnd.setHours(23, 59, 59, 999);

        for (const range of this.ranges) {
            const blockStart = this.parseLocal(range.start);
            const blockEnd = this.parseLocal(range.end);
            blockEnd.setHours(23, 59, 59, 999);

            // Check for any overlap
            if (checkStart <= blockEnd && checkEnd >= blockStart) {
                return true;
            }
        }
        return false;
    },

    /**
     * Get all blocked dates for a specific month
     * @param {number} year - Year (e.g., 2026)
     * @param {number} month - Month (0-11, where 0 = January)
     * @returns {number[]} - Array of blocked day numbers
     */
    getBlockedDaysInMonth: function(year, month) {
        const blockedDays = [];
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            if (this.isBlocked(date)) {
                blockedDays.push(day);
            }
        }
        return blockedDays;
    },

    /**
     * Get month status (available, partial, fully-booked)
     * @param {number} year - Year (e.g., 2026)
     * @param {number} month - Month (0-11)
     * @returns {string} - 'available', 'partial', or 'booked'
     */
    getMonthStatus: function(year, month) {
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const blockedDays = this.getBlockedDaysInMonth(year, month);

        if (blockedDays.length === 0) {
            return 'available';
        } else if (blockedDays.length === daysInMonth) {
            return 'booked';
        } else {
            return 'partial';
        }
    },

    /**
     * Get blocked ranges that fall within a specific month
     * @param {number} year - Year
     * @param {number} month - Month (0-11)
     * @returns {string} - Formatted string of blocked ranges (e.g., "Apr 1–16")
     */
    getBlockedRangesText: function(year, month) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const ranges = [];

        for (const range of this.ranges) {
            const start = this.parseLocal(range.start);
            const end = this.parseLocal(range.end);

            // Check if this range overlaps with the given month
            const monthStart = new Date(year, month, 1);
            const monthEnd = new Date(year, month + 1, 0);

            if (start <= monthEnd && end >= monthStart) {
                // Determine the visible portion within this month
                const visibleStart = start < monthStart ? 1 : start.getDate();
                const visibleEnd = end > monthEnd ? monthEnd.getDate() : end.getDate();

                if (visibleStart === visibleEnd) {
                    ranges.push(`${monthNames[month]} ${visibleStart}`);
                } else {
                    ranges.push(`${monthNames[month]} ${visibleStart}–${visibleEnd}`);
                }
            }
        }

        return ranges.join(', ');
    },

    /**
     * Validate booking form dates
     * @param {string} checkinDate - Check-in date (YYYY-MM-DD)
     * @param {string} checkoutDate - Check-out date (YYYY-MM-DD)
     * @returns {object} - { valid: boolean, message: string }
     */
    validateBooking: function(checkinDate, checkoutDate) {
        if (!checkinDate || !checkoutDate) {
            return { valid: false, message: 'Please select both check-in and check-out dates.' };
        }

        const checkin = this.parseLocal(checkinDate);
        const checkout = this.parseLocal(checkoutDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (checkin < today) {
            return { valid: false, message: 'Check-in date cannot be in the past.' };
        }

        if (checkout <= checkin) {
            return { valid: false, message: 'Check-out date must be after check-in date.' };
        }

        if (this.hasOverlap(checkinDate, checkoutDate)) {
            return {
                valid: false,
                message: 'Sorry, some dates in your selected range are not available. Please choose different dates.'
            };
        }

        return { valid: true, message: 'Dates are available!' };
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlockedDates;
}
