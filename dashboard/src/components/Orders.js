import React, { useState, useEffect, memo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  Container,
  Card,
  CardContent,
  Skeleton
} from "@mui/material";
import { 
  TrendingUp, 
  TrendingDown,
  Refresh as RefreshIcon
} from "@mui/icons-material";
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safeDate,
  safeIsArray,
  safeMap
} from '../utils/safeUtils';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get("http://localhost:3002/allOrders");
      
      if (!response.data || !Array.isArray(response.data)) {
        setOrders([]);
        return;
      }
      
      // Remove duplicate orders
      const uniqueOrders = response.data.reduce((acc, current) => {
        if (!current || !current.name) return acc;
        
        const isDuplicate = acc.some(item => 
          item.name === current.name && 
          item.qty === current.qty && 
          item.price === current.price &&
          Math.abs(new Date(item.timestamp || 0) - new Date(current.timestamp || 0)) < 1000
        );
        
        if (!isDuplicate) {
          acc.push(current);
        }
        return acc;
      }, []);
      
      setOrders(uniqueOrders);
    } catch (err) {
      setError("Failed to fetch orders");
      console.error(err);
      setOrders([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Removed formatCurrency and formatDate - now using safeCurrency and safeDate from utils

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Skeleton variant="text" width={300} height={40} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={400} height={24} />
        </Box>
        
        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <CardContent sx={{ p: 3 }}>
            <Skeleton variant="text" width={200} height={24} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={400} />
          </CardContent>
        </Card>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Orders
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            View your trading history
          </Typography>
        </Box>
        
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          startIcon={<RefreshIcon />}
          onClick={fetchOrders}
          sx={{ borderRadius: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  if (!orders.length) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Orders
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            View your trading history
          </Typography>
        </Box>
        
        <Card sx={{ 
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          textAlign: 'center', 
          py: 8, 
          backgroundColor: '#f8f9fa', 
          border: '2px dashed #e0e0e0'
        }}>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 2, color: 'text.secondary' }}>
              No Orders Found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              You haven't placed any orders yet
            </Typography>
            <Button 
              component={Link} 
              to="/dashboard" 
              variant="contained"
              size="large"
              sx={{ borderRadius: 2 }}
            >
              Start Trading
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Orders ({orders.length})
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Your trading history
          </Typography>
        </Box>
        <Button 
          variant="outlined" 
          startIcon={<RefreshIcon />}
          onClick={fetchOrders}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          Refresh
        </Button>
      </Box>

      <Card sx={{ 
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        }
      }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ 
                  backgroundColor: '#f8f9fa',
                  '& .MuiTableCell-root': {
                    borderBottom: '2px solid #e0e0e0',
                    fontWeight: 600,
                    color: 'text.primary',
                    fontSize: '0.95rem',
                    padding: '16px'
                  }
                }}>
                  <TableCell>Stock</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Total Value</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
            <TableBody>
              {safeMap(orders, (order, index) => {
                if (!order || typeof order !== 'object') {
                  return (
                    <TableRow key={`fallback-${index}`}>
                      <TableCell colSpan={6}>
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
                    key={order._id || `${name}-${order.timestamp}-${index}`} 
                    sx={{ 
                      '&:hover': { backgroundColor: '#f9f9f9' },
                      '&:last-child td': { borderBottom: 0 },
                      '& .MuiTableCell-root': {
                        borderBottom: '1px solid #f0f0f0',
                        padding: '12px 16px',
                        fontSize: '0.95rem'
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
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.95rem' }}>
                        {safeDate(order.timestamp)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default memo(Orders);