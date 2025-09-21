import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { TrendingUp, TrendingDown, AccountBalance, AttachMoney } from '@mui/icons-material';

const SummaryCards = ({ holdings = [], orders = [] }) => {
  // Calculate portfolio metrics
  const totalInvestment = holdings.reduce((sum, stock) => sum + (stock.avg * stock.qty), 0);
  const currentValue = holdings.reduce((sum, stock) => sum + (stock.price * stock.qty), 0);
  const totalPnL = currentValue - totalInvestment;
  const pnlPercentage = totalInvestment > 0 ? (totalPnL / totalInvestment) * 100 : 0;
  
  // Calculate today's P&L based on day change percentages from holdings
  const todaysPnL = holdings.reduce((sum, stock) => {
    const stockValue = stock.price * stock.qty;
    const dayChangePercent = parseFloat(stock.day.replace('%', '').replace('+', '')) || 0;
    return sum + (stockValue * dayChangePercent / 100);
  }, 0);
  const todaysPnLPercentage = currentValue > 0 ? (todaysPnL / currentValue) * 100 : 0;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (percentage) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const cards = [
    {
      title: 'Portfolio Value',
      value: formatCurrency(currentValue),
      change: formatPercentage(pnlPercentage),
      isPositive: pnlPercentage >= 0,
      icon: <AccountBalance sx={{ fontSize: 40 }} />,
      color: '#1976d2'
    },
    {
      title: 'Invested Amount',
      value: formatCurrency(totalInvestment),
      change: `${holdings.length} stocks`,
      isPositive: true,
      icon: <AttachMoney sx={{ fontSize: 40 }} />,
      color: '#388e3c'
    },
    {
      title: "Today's P&L",
      value: formatCurrency(todaysPnL),
      change: formatPercentage(todaysPnLPercentage),
      isPositive: todaysPnL >= 0,
      icon: todaysPnL >= 0 ? <TrendingUp sx={{ fontSize: 40 }} /> : <TrendingDown sx={{ fontSize: 40 }} />,
      color: todaysPnL >= 0 ? '#2e7d32' : '#d32f2f'
    }
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3, mb: 4 }}>
      {cards.map((card, index) => (
        <Card 
          key={card.title || index}
          sx={{ 
            background: `linear-gradient(135deg, ${card.color}15 0%, ${card.color}05 100%)`,
            border: `1px solid ${card.color}30`,
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: `0 8px 25px ${card.color}20`,
            }
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                {card.title}
              </Typography>
              <Box sx={{ color: card.color }}>
                {card.icon}
              </Box>
            </Box>
            
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
              {card.value}
            </Typography>
            
            <Chip
              label={card.change}
              size="small"
              sx={{
                backgroundColor: card.isPositive ? 'success.light' : 'error.light',
                color: card.isPositive ? 'success.dark' : 'error.dark',
                fontWeight: 600,
                fontSize: '0.875rem'
              }}
            />
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default SummaryCards;
