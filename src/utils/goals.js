//Percentage (0-100) of the goal reached with the current balance
export const goalProgress = (current, target) => {
  const goalTarget = Number(target);
  if (!(goalTarget > 0)) return 0;
  const percent = (Number(current) / goalTarget) * 100;
  return Math.min(Math.max(percent, 0), 100);
};
