import { BrnCalendarI18n } from '@spartan-ng/brain/calendar';

export const englishCalendarI18n: Partial<BrnCalendarI18n> = {
  formatWeekdayName: (index: number) => {
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    return weekdays[index];
  },
  months: () => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  formatHeader: (month: number, year: number) => {
    return new Date(year, month).toLocaleDateString('en', {
      month: 'long',
      year: 'numeric',
    });
  },
  formatMonth: (month: number) => {
    return new Date(2000, month).toLocaleDateString('en', {
      month: 'short',
    });
  },
  formatYear: (year: number): string => {
    return new Date(year, 0).toLocaleDateString('en', {
      year: 'numeric',
    });
  },
  labelPrevious: () => 'Go to the previous month',
  labelNext: () => 'Go to the next month',
  labelWeekday: (index: number) => {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return weekdays[index];
  },
  firstDayOfWeek: () => 0,
};

export const nepaliCalendarI18n: Partial<BrnCalendarI18n> = {
  formatWeekdayName: (index: number) => {
    const weekdays = ['आ', 'सो', 'मं', 'बु', 'बि', 'शु', 'श'];
    return weekdays[index];
  },
  months: () => ['जन', 'फेब', 'मार्च', 'अप्र', 'मे', 'जुन', 'जुल', 'अग', 'सेप', 'अक्ट', 'नोभ', 'डिस'],
  formatHeader: (month: number, year: number) => {
    return new Date(year, month).toLocaleDateString('ne', {
      month: 'long',
      year: 'numeric',
    });
  },
  formatMonth: (month: number) => {
    return new Date(2000, month).toLocaleDateString('ne', {
      month: 'short',
    });
  },
  formatYear: (year: number): string => {
    return new Date(year, 0).toLocaleDateString('ne', {
      year: 'numeric',
    });
  },
  labelPrevious: () => 'अघिल्लो महिनामा जानुहोस्',
  labelNext: () => 'अर्को महिनामा जानुहोस्',
  labelWeekday: (index: number) => {
    const weekdays = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
    return weekdays[index];
  },
  firstDayOfWeek: () => 0,
};
