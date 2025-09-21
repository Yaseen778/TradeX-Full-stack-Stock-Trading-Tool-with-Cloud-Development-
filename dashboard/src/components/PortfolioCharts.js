import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const PortfolioCharts = ({ holdings = [], orders = [] }) => {
  // Prepare data for pie chart (holdings distribution)
  const pieData = holdings.map(stock => ({
    name: stock.name,
    value: stock.price * stock.qty,
    percentage: 0 // Will be calculated
  }));

  // Calculate percentages
  const totalValue = pieData.reduce((sum, item) => sum + item.value, 0);
  pieData.forEach(item => {
    item.percentage = totalValue > 0 ? (item.value / totalValue) * 100 : 0;
  });

  // Generate portfolio trend based on orders and holdings data
  const generateTrendData = () => {
    const trendData = [];
    const baseInvestment = holdings.reduce((sum, stock) => sum + (stock.avg * stock.qty), 0);
    const currentPortfolioValue = totalValue;
    
    // Create trend for last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Calculate portfolio value for this day based on orders
      let dayValue = baseInvestment;
      
      // Add orders that happened before this day
      const ordersBeforeToday = orders.filter(order => {
        if (!order.timestamp) return false;
        const orderDate = new Date(order.timestamp);
        return orderDate <= date;
      });
      
      // Simulate portfolio growth based on orders
      ordersBeforeToday.forEach(order => {
        const orderValue = order.qty * order.price;
        if (order.mode === 'BUY') {
          dayValue += orderValue * 0.02; // Assume 2% growth per buy order
        } else {
          dayValue -= orderValue * 0.01; // Assume 1% decline per sell order
        }
      });
      
      // Add some realistic market variation
      const marketVariation = (Math.random() - 0.5) * 0.05; // ±2.5% daily variation
      dayValue = dayValue * (1 + marketVariation);
      
      trendData.push({
        date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        value: Math.round(dayValue),
        investment: Math.round(baseInvestment)
      });
    }
    
    return trendData;
  };
  
  const trendData = generateTrendData();

  const COLORS = ['#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2', '#00796b', '#5d4037', '#455a64'];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box sx={{ 
          backgroundColor: 'white', 
          p: 2, 
          borderRadius: 2, 
          boxShadow: 3,
          border: '1px solid #e0e0e0'
        }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography key={index} variant="body2" sx={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 3, mb: 4 }}>
      {/* Holdings Distribution Pie Chart */}
      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            Holdings Distribution
          </Typography>
          {pieData.length > 0 ? (
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No holdings data available
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Portfolio Trend Line Chart */}
      <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            Portfolio Trend (30 Days)
          </Typography>
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#1976d2" 
                  strokeWidth={3}
                  name="Portfolio Value"
                  dot={{ fill: '#1976d2', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="investment" 
                  stroke="#388e3c" 
                  strokeWidth={2}
                  name="Investment"
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PortfolioCharts;
