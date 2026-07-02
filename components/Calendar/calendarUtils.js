export const getDaysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

export const generateCalendar = (year, month) => {
  const days = [];

  const firstDay = new Date(year, month, 1).getDay();

  const previousMonthDays = getDaysInMonth(year, month - 1);

  // Previous Month
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, previousMonthDays - i),
      day: previousMonthDays - i,
      currentMonth: false,
    });
  }

  // Current Month
  const totalDays = getDaysInMonth(year, month);

  for (let i = 1; i <= totalDays; i++) {
    days.push({
      date: new Date(year, month, i),
      day: i,
      currentMonth: true,
    });
  }

  // Next Month
  let nextDay = 1;

  while (days.length % 7 !== 0) {
    days.push({
      date: new Date(year, month + 1, nextDay),
      day: nextDay,
      currentMonth: false,
    });

    nextDay++;
  }

  return days;
};

export const isSameDate = (date1, date2) => {
  if (!date1 || !date2) return false;

  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};

export const isToday = (date) => {
  return isSameDate(date, new Date());
};

export const isDisabled = (date, minDate) => {
  if (!minDate) return false;

  const current = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const min = new Date(
    minDate.getFullYear(),
    minDate.getMonth(),
    minDate.getDate()
  );

  return current < min;
};