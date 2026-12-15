const DEFAULT_DATE_OPTIONS = {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export const formatDate = (date, options = {}) => {
  if (date === null || date === undefined || date === "") {
    return "-";
  }

  const dateValue = new Date(date);

  if (Number.isNaN(dateValue.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    ...DEFAULT_DATE_OPTIONS,
    ...options,
  }).format(dateValue);
};
