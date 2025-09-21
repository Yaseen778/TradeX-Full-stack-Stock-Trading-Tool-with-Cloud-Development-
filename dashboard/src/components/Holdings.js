import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField,
  Avatar,
  Chip,
  Alert,
  CircularProgress,
  Container,
  Card,
  CardContent,
  Skeleton
} from "@mui/material";
import { 
  DataGrid, 
  GridActionsCellItem, 
  GridToolbar 
} from "@mui/x-data-grid";
import { 
  TrendingUp, 
  TrendingDown,
  Refresh as RefreshIcon
} from "@mui/icons-material";
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safeNumber, 
  safePercentage,
  safeIsArray,
  safeMap,
  safeGet,
  safePnL,
  safePnLPercentage
} from '../utils/safeUtils';

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [showSellForm, setShowSellForm] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [tradeForm, setTradeForm] = useState({ qty: 1, price: 0 });
  const [tradeLoading, setTradeLoading] = useState(false);

  const fetchHoldings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get("http://localhost:3002/allHoldings");
      
      if (!response.data || !Array.isArray(response.data)) {
        setAllHoldings([]);
        return;
      }
      
      // Handle duplicate holdings - sometimes API returns same stock multiple times
      const uniqueHoldings = response.data.reduce((acc, current) => {
        if (!current || !current.name) return acc;
        
        const existingIndex = acc.findIndex(item => item.name === current.name);
        
        if (existingIndex >= 0) {
          // Keep the record with higher quantity or more recent timestamp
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
      
      setAllHoldings(uniqueHoldings);
    } catch (err) {
      setError("Failed to fetch holdings");
      setAllHoldings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    
    fetchHoldings();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const handleBuy = (stock) => {
    setSelectedStock(stock);
    setTradeForm({ qty: 1, price: stock.price });
    setShowBuyForm(true);
  };

  const handleSell = (stock) => {
    setSelectedStock(stock);
    setTradeForm({ qty: 1, price: stock.price });
    setShowSellForm(true);
  };

  const executeTrade = async (mode) => {
    if (!selectedStock || tradeForm.qty <= 0 || tradeForm.price <= 0) {
      setError("Please enter valid quantity and price");
      return;
    }

    try {
      setTradeLoading(true);
      setError("");

      const endpoint = mode === 'BUY' ? '/newOrder' : '/sellStock';
      const payload = mode === 'BUY' 
        ? { name: selectedStock.name, qty: tradeForm.qty, price: tradeForm.price, mode: 'BUY' }
        : { name: selectedStock.name, qty: tradeForm.qty, price: tradeForm.price };

      const response = await axios.post(`http://localhost:3002${endpoint}`, payload);
      
      // Refresh holdings after successful trade
      await fetchHoldings();
      
      // Close form and show success
      setShowBuyForm(false);
      setShowSellForm(false);
      setSelectedStock(null);
      setTradeForm({ qty: 1, price: 0 });
      
      // Show success message (you can implement a toast here)
      alert(`${mode} order executed successfully!`);
      
    } catch (err) {
      const errorMessage = err.response?.data?.message || `Failed to ${mode.toLowerCase()} stock`;
      setError(errorMessage);
    } finally {
      setTradeLoading(false);
    }
  };

  // Removed formatCurrency - now using safeCurrency from utils

  // Prepare data for DataGrid
  const rows = allHoldings.map((stock, index) => {
    if (!stock || !stock.name) {
      return {
        id: `fallback-${index}`,
        name: "--",
        qty: 0,
        avgPrice: 0,
        ltp: 0,
        currentValue: 0,
        pnl: 0,
        pnlPercentage: 0,
        netChange: "--",
        dayChange: "--",
        isLoss: false,
        originalData: {}
      };
    }

    const price = stock.price || 0;
    const qty = stock.qty || 0;
    const avg = stock.avg || 0;
    
    const currentValue = price * qty;
    const investedValue = avg * qty;
    const pnl = currentValue - investedValue;
    const pnlPercentage = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
    
    return {
      id: stock._id || stock.name || `stock-${index}`,
      name: stock.name,
      qty: qty,
      avgPrice: avg,
      ltp: price,
      currentValue: currentValue,
      pnl: pnl,
      pnlPercentage: pnlPercentage,
      netChange: stock.net || "--",
      dayChange: stock.day || "--",
      isLoss: Boolean(stock.isLoss),
      originalData: stock
    };
  });

  const columns = [
    {
      field: 'name',
      headerName: 'Stock',
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              backgroundColor: 'primary.main',
              fontSize: '14px',
              fontWeight: 600
            }}
          >
            {safeFirstChar(params.value)}
          </Avatar>
          <Typography variant="body2" fontWeight={600}>
            {safeText(params.value)}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'qty',
      headerName: 'Quantity',
      width: 100,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {safeNumber(params.value, "0")}
        </Typography>
      ),
    },
    {
      field: 'avgPrice',
      headerName: 'Avg Price',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'ltp',
      headerName: 'LTP',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'currentValue',
      headerName: 'Current Value',
      width: 140,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'pnl',
      headerName: 'P&L',
      width: 120,
      type: 'number',
      valueFormatter: (params) => safeCurrency(params.value),
      renderCell: (params) => {
        const value = typeof params.value === 'number' ? params.value : 0;
        return (
          <Typography
            variant="body2"
            color={value >= 0 ? 'success.main' : 'error.main'}
            fontWeight={600}
          >
            {safeCurrency(value)}
          </Typography>
        );
      },
    },
    {
      field: 'pnlPercentage',
      headerName: 'P&L %',
      width: 100,
      type: 'number',
      valueFormatter: (params) => safePercentage(params.value),
      renderCell: (params) => {
        const value = typeof params.value === 'number' ? params.value : 0;
        return (
          <Chip
            label={safePercentage(value)}
            color={value >= 0 ? 'success' : 'error'}
            size="small"
            icon={value >= 0 ? <TrendingUp /> : <TrendingDown />}
          />
        );
      },
    },
    {
      field: 'dayChange',
      headerName: 'Day Change',
      width: 120,
      renderCell: (params) => (
        <Typography
          variant="body2"
          color={params.row.isLoss ? 'error.main' : 'success.main'}
          fontWeight={600}
        >
          {safeText(params.value)}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      type: 'actions',
      getActions: (params) => [
        <GridActionsCellItem
          icon={<AddShoppingCartIcon />}
          label="Buy"
          onClick={() => handleBuy(params.row.originalData)}
          sx={{ color: 'success.main' }}
        />,
        <GridActionsCellItem
          icon={<RemoveShoppingCartIcon />}
          label="Sell"
          onClick={() => handleSell(params.row.originalData)}
          sx={{ color: 'error.main' }}
        />,
      ],
    },
  ];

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
            <Skeleton variant="rectangular" height={500} />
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
            Holdings ({allHoldings.length})
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Manage your stock portfolio
          </Typography>
        </Box>
        <Button 
          variant="outlined" 
          startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
          onClick={fetchHoldings}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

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
          <DataGrid
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            slots={{
              toolbar: GridToolbar,
            }}
            sx={{
              border: 'none',
              borderRadius: 3,
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #f0f0f0',
                fontSize: '0.95rem',
                padding: '8px 16px',
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#f8f9fa',
                borderBottom: '2px solid #e0e0e0',
                fontSize: '0.95rem',
                fontWeight: 600,
                color: 'text.primary',
              },
              '& .MuiDataGrid-toolbarContainer': {
                padding: '16px 24px',
                backgroundColor: '#f8f9fa',
                borderBottom: '1px solid #e0e0e0',
              },
              '& .MuiDataGrid-row': {
                '&:hover': {
                  backgroundColor: '#f9f9f9',
                },
              },
              '& .MuiDataGrid-footerContainer': {
                borderTop: '1px solid #e0e0e0',
                backgroundColor: '#f8f9fa',
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Buy Form Modal */}
      <Dialog open={showBuyForm} onClose={() => setShowBuyForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Buy {selectedStock?.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={tradeForm.qty || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, qty: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 1 }}
              required
            />
            <TextField
              fullWidth
              label="Price"
              type="number"
              value={tradeForm.price || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, price: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 0.01, step: 0.01 }}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBuyForm(false)} disabled={tradeLoading}>
            Cancel
          </Button>
          <Button 
            onClick={() => executeTrade('BUY')} 
            variant="contained"
            color="success"
            disabled={tradeLoading}
            startIcon={tradeLoading ? <CircularProgress size={20} /> : <AddShoppingCartIcon />}
          >
            {tradeLoading ? 'Buying...' : 'Buy'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sell Form Modal */}
      <Dialog open={showSellForm} onClose={() => setShowSellForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Sell {selectedStock?.name}</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Available: {selectedStock?.qty} shares
          </Alert>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={tradeForm.qty || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, qty: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 1, max: selectedStock?.qty }}
              required
            />
            <TextField
              fullWidth
              label="Price"
              type="number"
              value={tradeForm.price || ''}
              onChange={(e) => {
                const value = e.target.value;
                setTradeForm({...tradeForm, price: value === '' ? 0 : Number(value) || 0});
              }}
              inputProps={{ min: 0.01, step: 0.01 }}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSellForm(false)} disabled={tradeLoading}>
            Cancel
          </Button>
          <Button 
            onClick={() => executeTrade('SELL')} 
            variant="contained"
            color="error"
            disabled={tradeLoading}
            startIcon={tradeLoading ? <CircularProgress size={20} /> : <RemoveShoppingCartIcon />}
          >
            {tradeLoading ? 'Selling...' : 'Sell'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Holdings;