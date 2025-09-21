import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Paper,
  Tabs,
  Tab,
  IconButton,
  CircularProgress,
  Alert,
  Skeleton,
  Grid
} from "@mui/material";
import { 
  Refresh as RefreshIcon,
  TrendingUp,
  PieChart as PieChartIcon,
  ShowChart
} from "@mui/icons-material";
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement,
  Filler,
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';
import { 
  safeCurrency, 
  safeText
} from '../utils/safeUtils';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  Filler
);

const Charts = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartData, setChartData] = useState({
    portfolioTrend: null,
    holdingsDistribution: null,
    stockPerformance: null
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const response = await axios.get("http://localhost:3002/allHoldings");
      const holdingsData = response?.data || [];
      
      setHoldings(holdingsData);
      
      // Generate chart data
      generateChartData(holdingsData);
      
    } catch (error) {
      setError("Failed to load chart data");
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (holdingsData) => {
    // Portfolio Trend Chart (Last 7 days)
    const portfolioTrend = generatePortfolioTrend(holdingsData);
    
    // Holdings Distribution Pie Chart
    const holdingsDistribution = generateHoldingsDistribution(holdingsData);
    
    // Stock Performance Comparison
    const stockPerformance = generateStockPerformance(holdingsData);
    
    setChartData({
      portfolioTrend,
      holdingsDistribution,
      stockPerformance
    });
  };

  const generatePortfolioTrend = (holdingsData) => {
    const days = 7;
    const labels = [];
    const portfolioValues = [];
    
    // Calculate current portfolio value
    const currentValue = holdingsData.reduce((sum, holding) => {
      return sum + ((holding.price || 0) * (holding.qty || 0));
    }, 0);
    
    // Generate trend data for last 7 days
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
      
      // Generate realistic trend with some volatility
      const dayVariation = (Math.random() - 0.5) * 0.05; // ±2.5% daily variation
      const portfolioValue = currentValue * (1 + dayVariation);
      
      portfolioValues.push(Math.max(0, portfolioValue));
    }
    
    return {
      labels,
      datasets: [
        {
          label: 'Portfolio Value',
          data: portfolioValues,
          borderColor: '#1976d2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const generateHoldingsDistribution = (holdingsData) => {
    if (!holdingsData || holdingsData.length === 0) {
      return {
        labels: ['No Holdings'],
        datasets: [{
          data: [1],
          backgroundColor: ['#e0e0e0'],
          borderWidth: 2,
          borderColor: '#fff',
        }],
      };
    }

    const labels = holdingsData.map(h => h.name);
    const data = holdingsData.map(h => (h.price || 0) * (h.qty || 0));
    
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
      '#FF9F40', '#C9CBCF', '#FF6384', '#36A2EB', '#FFCE56'
    ];
    
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors.slice(0, labels.length),
          borderWidth: 2,
          borderColor: '#fff',
          hoverBorderWidth: 3,
        },
      ],
    };
  };


  const generateStockPerformance = (holdingsData) => {
    if (!holdingsData || holdingsData.length === 0) {
      return {
        labels: ['No Holdings'],
        datasets: [{
          label: 'Performance %',
          data: [0],
          backgroundColor: ['rgba(158, 158, 158, 0.8)'],
          borderColor: ['#9e9e9e'],
          borderWidth: 1,
        }],
      };
    }

    const labels = holdingsData.map(h => h.name);
    const performanceData = holdingsData.map(h => {
      const price = h.price || 0;
      const avg = h.avg || 0;
      return avg > 0 ? ((price - avg) / avg) * 100 : 0;
    });
    
    return {
      labels,
      datasets: [
        {
          label: 'Performance %',
          data: performanceData,
          backgroundColor: performanceData.map(value => 
            value >= 0 ? 'rgba(76, 175, 80, 0.8)' : 'rgba(244, 67, 54, 0.8)'
          ),
          borderColor: performanceData.map(value => 
            value >= 0 ? '#4caf50' : '#f44336'
          ),
          borderWidth: 1,
        },
      ],
    };
  };

  useEffect(() => {
    fetchData();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            family: 'Inter, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#1976d2',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            if (context.dataset.label === 'Portfolio Value' || context.dataset.label === 'Invested Amount') {
              return `${context.dataset.label}: ${safeCurrency(context.parsed.y)}`;
            }
            return `${context.dataset.label}: ${context.parsed.y}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          },
          callback: function(value) {
            return safeCurrency(value);
          }
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#1976d2',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${safeCurrency(context.parsed)} (${percentage}%)`;
          }
        }
      }
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={300} height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={400} height={24} />
        </Box>
        
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
              <CardContent sx={{ p: 3 }}>
                <Skeleton variant="rectangular" height={400} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <IconButton onClick={fetchData} color="primary">
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Portfolio Analytics
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Comprehensive charts and analytics for your portfolio
          </Typography>
        </Box>
        <IconButton 
          onClick={fetchData}
          disabled={loading}
          sx={{ 
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': {
              backgroundColor: 'primary.dark',
            }
          }}
        >
          <RefreshIcon />
        </IconButton>
      </Box>

      <Paper sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          sx={{ 
            borderBottom: '1px solid #e0e0e0',
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              minHeight: 60,
            }
          }}
        >
          <Tab 
            icon={<ShowChart />} 
            label="Portfolio Trend" 
            iconPosition="start"
          />
          <Tab 
            icon={<PieChartIcon />} 
            label="Holdings Distribution" 
            iconPosition="start"
          />
          <Tab 
            icon={<TrendingUp />} 
            label="Stock Performance" 
            iconPosition="start"
          />
        </Tabs>

        <Box sx={{ p: 3, minHeight: 500 }}>
          {activeTab === 0 && chartData.portfolioTrend && (
            <Box sx={{ height: 400 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                7-Day Portfolio Trend
              </Typography>
              <Line data={chartData.portfolioTrend} options={chartOptions} />
            </Box>
          )}

          {activeTab === 1 && chartData.holdingsDistribution && (
            <Box sx={{ height: 400 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Holdings Distribution
              </Typography>
              <Pie data={chartData.holdingsDistribution} options={pieChartOptions} />
            </Box>
          )}

          {activeTab === 2 && chartData.stockPerformance && (
            <Box sx={{ height: 400 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Stock Performance
              </Typography>
              <Bar data={chartData.stockPerformance} options={chartOptions} />
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default Charts;
