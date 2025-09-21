import React, { useState, useEffect, useRef } from "react";
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
  Skeleton,
  Button
} from "@mui/material";
import Grid from '@mui/material/Grid';
import { 
  TrendingUp, 
  TrendingDown,
  AccountBalanceWallet,
  AttachMoney,
  ShowChart,
  Refresh as RefreshIcon
} from "@mui/icons-material";
import axios from "axios";
import { Pie, Line, Doughnut } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from 'chart.js';
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safeIsArray,
  safeMap,
  safeReduce
} from '../utils/safeUtils';
import { hybridDataService } from '../utils/hybridDataService';
import DatabaseReset from './DatabaseReset';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Summary = () => {
  const navigate = useNavigate();
  const [holdings, setHoldings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [marketData, setMarketData] = useState(null);
  const [portfolioMetrics, setPortfolioMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pieChartRef = useRef(null);
  const lineChartRef = useRef(null);

  const calculatePortfolioMetrics = (holdingsData) => {
    if (!Array.isArray(holdingsData) || holdingsData.length === 0) {
      return {
        portfolioValue: 0,
        investedAmount: 0,
        todaysPnL: 0,
        todaysPnLPercentage: 0,
        totalHoldings: 0,
        lastUpdated: new Date().toISOString()
      };
    }

    const portfolioValue = holdingsData.reduce((sum, holding) => {
      return sum + ((holding.price || 0) * (holding.qty || 0));
    }, 0);

    const investedAmount = holdingsData.reduce((sum, holding) => {
      return sum + ((holding.avg || 0) * (holding.qty || 0));
    }, 0);

    const todaysPnL = portfolioValue - investedAmount;
    const todaysPnLPercentage = investedAmount > 0 ? 
      (todaysPnL / investedAmount) * 100 : 0;

    return {
      portfolioValue,
      investedAmount,
      todaysPnL,
      todaysPnLPercentage,
      totalHoldings: holdingsData.length,
      lastUpdated: new Date().toISOString()
    };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Fetch data directly from backend APIs
      const [holdingsResponse, ordersResponse] = await Promise.all([
        axios.get("http://localhost:3002/allHoldings"),
        axios.get("http://localhost:3002/allOrders")
      ]);
      
      const holdingsData = holdingsResponse?.data || [];
      const ordersData = ordersResponse?.data || [];
      
      setHoldings(holdingsData);
      setOrders(ordersData);
      
      // Calculate portfolio metrics
      const metrics = calculatePortfolioMetrics(holdingsData);
      setPortfolioMetrics(metrics);
      
      // Set market data (using static data for now)
      setMarketData({
        nifty50: { value: 19832.45, change: 1.2, changePercent: 0.61 },
        sensex: { value: 66123.45, change: 0.8, changePercent: 0.48 },
        niftyBank: { value: 45250.75, change: 2.1, changePercent: 0.85 }
      });
      
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // Handle database reset
  const handleDatabaseReset = () => {
    fetchData(); // Refresh data after reset
  };

  useEffect(() => {
    let isMounted = true;
    
    const fetchDataSafe = async () => {
      try {
        setLoading(true);
        setError("");
        const [holdingsResponse, ordersResponse] = await Promise.all([
          axios.get("http://localhost:3002/allHoldings"),
          axios.get("http://localhost:3002/allOrders")
        ]);
        
        if (isMounted) {
          const holdingsData = safeIsArray(holdingsResponse?.data) ? holdingsResponse.data : [];
          const ordersData = safeIsArray(ordersResponse?.data) ? ordersResponse.data : [];
          
          setHoldings(holdingsData);
          setOrders(ordersData);
          
          // Calculate portfolio metrics immediately
          const metrics = calculatePortfolioMetrics(holdingsData);
          setPortfolioMetrics(metrics);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        if (isMounted) {
          setError("Failed to load dashboard data");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchDataSafe();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Recalculate portfolio metrics whenever holdings change
  useEffect(() => {
    if (holdings.length > 0) {
      const metrics = calculatePortfolioMetrics(holdings);
      setPortfolioMetrics(metrics);
    }
  }, [holdings]);

  // Removed formatCurrency - now using safeCurrency from utils

  // Use portfolio metrics from hybrid service
  const portfolioValue = portfolioMetrics?.portfolioValue || 0;
  const investedAmount = portfolioMetrics?.investedAmount || 0;
  const todaysPnL = portfolioMetrics?.todaysPnL || 0;
  const todaysPnLPercentage = portfolioMetrics?.todaysPnLPercentage || 0;

  // Generate pie chart data from actual holdings
  const pieData = {
    labels: holdings.map(h => h.name),
    datasets: [
      {
        data: holdings.map(h => {
          const price = typeof h.price === 'number' ? h.price : 0;
          const qty = typeof h.qty === 'number' ? h.qty : 0;
          return price * qty;
        }),
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
          '#FF9F40', '#FF6384', '#C9CBCF', '#FF6384', '#36A2EB',
          '#FFCE56', '#4BC0C0', '#9966FF'
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
    lastUpdated: new Date().toISOString(),
    dataSource: 'mongodb',
    isLive: false
  };

  // TODO: Replace with API call to fetch portfolio trend data
  // const fetchPortfolioTrend = async () => {
  //   try {
  //     const response = await axios.get('http://localhost:3002/api/portfolio/trend');
  //     return response.data;
  //   } catch (error) {
  //     console.error('Error fetching portfolio trend:', error);
  //     return { labels: [], datasets: [] };
  //   }
  // };

  // Generate sample portfolio trend data
  const generatePortfolioTrendData = () => {
    const currentValue = portfolioValue;
    const days = 7;
    const labels = [];
    const data = [];
    
    // Generate last 7 days of data
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
      
      // Generate realistic trend data (slight variations)
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      const dayValue = currentValue * (1 + variation);
      data.push(Math.max(0, dayValue));
    }
    
    return { labels, data };
  };

  const trendData = generatePortfolioTrendData();
  const lineData = {
    labels: trendData.labels,
    datasets: [
      {
        label: 'Portfolio Value',
        data: trendData.data,
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Check if we have portfolio trend data
  const hasPortfolioTrendData = lineData.labels.length > 0 && lineData.datasets[0].data.length > 0;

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
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return safeCurrency(context.parsed.y);
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
          drawBorder: false,
        },
        ticks: {
          color: '#666',
          font: {
            size: 11,
            weight: '500'
          },
          callback: function(value) {
            return safeCurrency(value);
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#666',
          font: {
            size: 11,
            weight: '500'
          }
        }
      }
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
        backgroundColor: '#1976d2',
        borderColor: '#1976d2',
        borderWidth: 2
      },
      line: {
        borderWidth: 3,
        tension: 0.4
      }
    }
  };

  const pieOptions = {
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
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${safeCurrency(context.parsed)} (${percentage}%)`;
          }
        }
      }
    },
    elements: {
      arc: {
        borderWidth: 3,
        borderColor: '#fff'
      }
    }
  };

  // Get recent orders (last 5) with safe checks
  const recentOrders = safeIsArray(orders) ? orders.slice(-5).reverse() : [];

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={300} height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={400} height={24} />
        </Box>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[1, 2, 3].map((item) => (
            <Grid key={item} item xs={12} sm={6} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                    <Skeleton variant="text" width={120} height={24} />
                  </Box>
                  <Skeleton variant="text" width={150} height={32} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width={100} height={20} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Skeleton variant="text" width={200} height={24} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={300} />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Skeleton variant="text" width={200} height={24} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={300} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card>
          <CardContent>
            <Skeleton variant="text" width={150} height={24} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={200} />
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
          Hi, User! 👋
        </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
          Welcome to your trading dashboard
        </Typography>
            {portfolioMetrics?.lastUpdated && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                Last updated: {new Date(portfolioMetrics.lastUpdated).toLocaleTimeString('en-IN')}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button 
              variant="outlined" 
              startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
              onClick={fetchData}
              disabled={loading}
              sx={{ borderRadius: 2 }}
            >
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </Button>
            <DatabaseReset onReset={handleDatabaseReset} />
          </Box>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card className="trading-card" sx={{ 
            height: '100%', 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(30, 58, 138, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'primary.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: '0 6px 20px rgba(30, 58, 138, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <AccountBalanceWallet sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Portfolio Value
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    LIVE
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                mb: 1, 
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {safeCurrency(portfolioValue)}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  Current market value
                </Typography>
                <Box sx={{ 
                  width: 6, 
                  height: 6, 
                  borderRadius: '50%', 
                  backgroundColor: '#10b981',
                  animation: 'pulse 2s infinite'
                }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Card className="trading-card" sx={{ 
            height: '100%', 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid rgba(5, 150, 105, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #059669 0%, #10b981 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: 'success.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: '0 6px 20px rgba(5, 150, 105, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <AttachMoney sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Invested Amount
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    TOTAL
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h4" sx={{ 
                fontWeight: 800, 
                mb: 1, 
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif'
              }}>
                {safeCurrency(investedAmount)}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                  Total investment
                </Typography>
                <Box sx={{ 
                  width: 6, 
                  height: 6, 
                  borderRadius: '50%', 
                  backgroundColor: '#059669',
                  animation: 'pulse 2s infinite'
                }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Card className="trading-card" sx={{ 
            height: '100%', 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            border: `1px solid ${todaysPnL >= 0 ? 'rgba(5, 150, 105, 0.1)' : 'rgba(220, 38, 38, 0.1)'}`,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: todaysPnL >= 0 ? 
                'linear-gradient(90deg, #059669 0%, #10b981 100%)' : 
                'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ 
                  bgcolor: todaysPnL >= 0 ? 'success.main' : 'error.main', 
                  mr: 2,
                  width: 52,
                  height: 52,
                  boxShadow: todaysPnL >= 0 ? 
                    '0 6px 20px rgba(5, 150, 105, 0.3)' : 
                    '0 6px 20px rgba(220, 38, 38, 0.3)',
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  <ShowChart sx={{ fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    Today's P&L
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                    LIVE
                  </Typography>
                </Box>
              </Box>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 800, 
                  mb: 1,
                  color: todaysPnL >= 0 ? 'success.main' : 'error.main',
                  fontSize: '2rem',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                {safeCurrency(todaysPnL)}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography 
                  variant="body2" 
                  color={todaysPnL >= 0 ? 'success.main' : 'error.main'}
                  sx={{ fontWeight: 600, fontSize: '0.875rem' }}
                >
                  {typeof todaysPnLPercentage === 'number' ? 
                    `${todaysPnLPercentage >= 0 ? '+' : ''}${todaysPnLPercentage.toFixed(2)}%` : 
                    '--'
                  }
                </Typography>
                <Box sx={{ 
                  width: 6, 
                  height: 6, 
                  borderRadius: '50%', 
                  backgroundColor: todaysPnL >= 0 ? '#059669' : '#dc2626',
                  animation: 'pulse 2s infinite'
                }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
                Holdings Distribution
              </Typography>
              <Box sx={{ height: 300, position: 'relative' }}>
                {safeIsArray(holdings) && holdings.length > 0 ? (
                  <Pie 
                    ref={pieChartRef}
                    data={pieData} 
                    options={pieOptions} 
                  />
                ) : (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    flexDirection: 'column',
                    color: 'text.secondary'
                  }}>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      No holdings data available
                    </Typography>
                    <Typography variant="body2">
                      Add some stocks to see your portfolio distribution
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
                Portfolio Trend
              </Typography>
              <Box sx={{ height: 300, position: 'relative' }}>
                {lineData.labels.length > 0 ? (
                  <Line 
                    ref={lineChartRef}
                    data={lineData} 
                    options={chartOptions} 
                  />
                ) : (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    flexDirection: 'column',
                    color: 'text.secondary'
                  }}>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                      No trading history yet
                    </Typography>
                    <Typography variant="body2">
                      Portfolio trend will appear here once you start trading
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        }
      }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Portfolio Analytics
            </Typography>
            <Button 
              variant="outlined" 
              startIcon={<ShowChart />}
              onClick={() => navigate('/charts')}
              sx={{ borderRadius: 2 }}
            >
              View All Charts
            </Button>
          </Box>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box sx={{ height: 200 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.secondary' }}>
                  Portfolio Trend (7 Days)
                </Typography>
                <Line data={lineData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          return `${context.dataset.label}: ${safeCurrency(context.parsed.y)}`;
                        }
                      }
                    }
                  },
                  scales: {
                    x: { display: false },
                    y: {
                      ticks: {
                        callback: function(value) {
                          return safeCurrency(value);
                        }
                      }
                    }
                  }
                }} />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ height: 200 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: 'text.secondary' }}>
                  Holdings Distribution
                </Typography>
                <Doughnut data={pieData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { 
                      position: 'bottom',
                      labels: {
                        usePointStyle: true,
                        padding: 10,
                        font: { size: 10 }
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          const total = context.dataset.data.reduce((a, b) => a + b, 0);
                          const percentage = ((context.parsed / total) * 100).toFixed(1);
                          return `${context.label}: ${safeCurrency(context.parsed)} (${percentage}%)`;
                        }
                      }
                    }
                  }
                }} />
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        }
      }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
            Recent Orders
          </Typography>
          {recentOrders.length === 0 ? (
            <Box sx={{ 
              textAlign: 'center', 
              py: 6,
              backgroundColor: '#f8f9fa',
              borderRadius: 2,
              border: '2px dashed #e0e0e0'
            }}>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                No recent orders found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your trading activity will appear here
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ 
                    backgroundColor: '#f5f5f5',
                    '& .MuiTableCell-root': {
                      borderBottom: '2px solid #e0e0e0',
                      fontWeight: 600,
                      color: 'text.primary',
                      fontSize: '0.95rem'
                    }
                  }}>
                    <TableCell>Stock</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Total Value</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {safeMap(recentOrders, (order, index) => {
                    if (!order || typeof order !== 'object') {
                      return (
                        <TableRow key={`fallback-${index}`}>
                          <TableCell colSpan={5}>
                            <Typography variant="body2" color="text.secondary">
                              Invalid order data
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    }

                    const name = safeText(order.name);
                    const mode = safeText(order.mode);
                    const qty = typeof order.qty === 'number' ? order.qty : 0;
                    const price = typeof order.price === 'number' ? order.price : 0;
                    const totalValue = qty * price;

                    return (
                      <TableRow 
                        key={order._id || index}
                        sx={{ 
                          '&:hover': { backgroundColor: '#f9f9f9' },
                          '&:last-child td': { borderBottom: 0 },
                          '& .MuiTableCell-root': {
                            borderBottom: '1px solid #f0f0f0',
                            padding: '12px 16px'
                          }
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar
                              sx={{
                                width: 36,
                                height: 36,
                                backgroundColor: mode === 'BUY' ? 'success.light' : 'error.light',
                                fontSize: '16px',
                                fontWeight: 600,
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                              }}
                            >
                              {safeFirstChar(name)}
                            </Avatar>
                            <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
                              {name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={mode === 'BUY' ? <TrendingUp sx={{ fontSize: 16 }} /> : <TrendingDown sx={{ fontSize: 16 }} />}
                            label={mode}
                            color={mode === 'BUY' ? 'success' : 'error'}
                            size="small"
                            sx={{ 
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              height: 28,
                              '& .MuiChip-icon': {
                                fontSize: 16
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
                            {qty}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
                            {safeCurrency(price)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
                            {safeCurrency(totalValue)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Summary;
