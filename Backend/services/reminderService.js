const computeReminderStatus = (dueDate, currentMileage, dueMileage, existingStatus) => {
  if (existingStatus === 'Completed') return 'Completed';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dueDate);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  const mileageReached = dueMileage && currentMileage >= dueMileage;
  const mileageClose = dueMileage && currentMileage >= dueMileage - 1000;

  if (diffDays < 0 || mileageReached) return 'Overdue';
  if (diffDays <= 14 || mileageClose) return 'Due Soon';
  return 'Upcoming';
};

module.exports = { computeReminderStatus };
