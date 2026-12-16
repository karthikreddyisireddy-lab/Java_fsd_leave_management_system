// Error with an HTTP status code
const fail = (status, message) => Object.assign(new Error(message), { status });

// Passes errors from async functions to the error handler
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// "YYYY-MM-DD" -> Date, or null if it is not a real date
const parseDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !isNaN(date) && date.toISOString().startsWith(value) ? date : null;
};

const today = () => parseDate(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }));

module.exports = { fail, wrap, parseDate, today };
