/**
 * Transparent bill prediction using a recency-weighted moving average
 * blended with the most recent month-over-month trend. Deliberately NOT
 * dressed up as machine learning - the method is fully explainable and
 * documented here, matching the assignment's requirement to be honest
 * about what "sufficient data" looks like.
 */
function predictNextBill(bills) {
  const sorted = [...bills].sort((a, b) => (a.billingMonth > b.billingMonth ? 1 : -1));

  if (sorted.length === 0) {
    return {
      predictedAmount: null,
      predictedUnits: null,
      range: null,
      trend: null,
      changePercent: null,
      previousBill: null,
      hasSufficientData: false,
      message: "Add at least 2-3 bills to generate a prediction.",
    };
  }

  if (sorted.length === 1) {
    const last = sorted[0];
    return {
      predictedAmount: last.amount,
      predictedUnits: last.unitsConsumed,
      range: { low: Math.round(last.amount * 0.85), high: Math.round(last.amount * 1.15) },
      trend: "unknown",
      changePercent: null,
      previousBill: { billingMonth: last.billingMonth, amount: last.amount, unitsConsumed: last.unitsConsumed },
      hasSufficientData: false,
      message: "Add at least 2-3 bills to improve your prediction. This estimate is based on a single bill.",
    };
  }

  const recent = sorted.slice(-6);
  const weights = recent.map((_, i) => i + 1); // more recent bills weighted higher
  const weightSum = weights.reduce((a, b) => a + b, 0);

  const weightedAmount = recent.reduce((sum, b, i) => sum + b.amount * weights[i], 0) / weightSum;
  const weightedUnits = recent.reduce((sum, b, i) => sum + b.unitsConsumed * weights[i], 0) / weightSum;

  const last = sorted[sorted.length - 1];
  const prev = sorted[sorted.length - 2];
  const changePercent = prev.amount > 0 ? Math.round(((last.amount - prev.amount) / prev.amount) * 1000) / 10 : 0;

  let trend = "stable";
  if (changePercent > 5) trend = "rising";
  else if (changePercent < -5) trend = "falling";

  // Blend the weighted average with a dampened continuation of the latest
  // trend, so a single spike/dip doesn't dominate the prediction.
  const dampenedTrendFactor = 1 + changePercent / 100 / 2;
  const trendAdjustedAmount = last.amount * dampenedTrendFactor;
  const trendAdjustedUnits = last.unitsConsumed * dampenedTrendFactor;

  const predictedAmount = Math.round(weightedAmount * 0.6 + trendAdjustedAmount * 0.4);
  const predictedUnits = Math.round(weightedUnits * 0.6 + trendAdjustedUnits * 0.4);

  return {
    predictedAmount,
    predictedUnits,
    range: { low: Math.round(predictedAmount * 0.9), high: Math.round(predictedAmount * 1.1) },
    trend,
    changePercent,
    previousBill: { billingMonth: last.billingMonth, amount: last.amount, unitsConsumed: last.unitsConsumed },
    hasSufficientData: true,
    message: `Based on a recency-weighted average of your last ${recent.length} bills.`,
  };
}

module.exports = { predictNextBill };
