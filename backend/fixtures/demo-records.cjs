// Synthetic records for local initialization and isolated test databases.
// IDs and ages intentionally preserve the regression suite's boundary scenarios.
const students = [
  { id: 20001, name: 'Demo Student Atlas', age: 10, hometown: 'Colombo' },
  { id: 20002, name: 'Demo Student Birch', age: 9, hometown: 'Galle' },
  { id: 20003, name: 'Demo Student Cedar', age: 10, hometown: 'Kandy' },
];
const teachers = [
  { id: 10001, name: 'Demo Teacher Aspen', age: 45 },
  { id: 10002, name: 'Demo Teacher Birch', age: 40 },
  { id: 10003, name: 'Demo Teacher Cypress', age: 30 },
];
module.exports = { students, teachers };
