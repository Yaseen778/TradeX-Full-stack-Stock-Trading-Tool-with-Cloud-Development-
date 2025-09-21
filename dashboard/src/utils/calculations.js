// Financial calculations utility functions
// Used across multiple components for consistent calculations

export const calculatePnL = (currentPrice, avgPrice, quantity) => {
  const currentValue = currentPrice * quantity;
  const investedValue = avgPrice * quantity;
  return currentValue - investedValue;
};

export const calculatePnLPercentage = (currentPrice, avgPrice) => {
  if (!avgPrice || avgPrice === 0) return 0;
  return ((currentPrice - avgPrice) / avgPrice) * 100;
};

export const calculatePortfolioValue = (holdings) => {
  if (!Array.isArray(holdings)) return 0;
  return holdings.reduce((sum, holding) => {
    return sum + ((holding.price || 0) * (holding.qty || 0));
  }, 0);
};

export const calculateInvestedAmount = (holdings) => {
  if (!Array.isArray(holdings)) return 0;
  return holdings.reduce((sum, holding) => {
    return sum + ((holding.avg || 0) * (holding.qty || 0));
  }, 0);
};

export const formatCurrency = (amount) => {
  if (typeof amount !== 'number') return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatPercentage = (value) => {
  if (typeof value !== 'number') return '0.00%';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
};

export const formatNumber = (value) => {
  if (typeof value !== 'number') return '0';
  return new Intl.NumberFormat('en-IN').format(value);
};

export const removeDuplicates = (array, key) => {
  if (!Array.isArray(array)) return [];
  return array.reduce((acc, current) => {
    if (!current || !current[key]) return acc;
    
    const existingIndex = acc.findIndex(item => item[key] === current[key]);
    
    if (existingIndex >= 0) {
      // Keep the one with more recent data or higher quantity
      if (current.qty > acc[existingIndex].qty || 
          new Date(current.updatedAt || current.createdAt || 0) > 
          new Date(acc[existingIndex].updatedAt || acc[existingIndex].createdAt || 0)) {
        acc[existingIndex] = current;
      }
    } else {
      acc.push(current);
    }
    return acc;
  }, []);
};
