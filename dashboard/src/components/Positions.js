import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  Container,
  Card,
  CardContent,
  Skeleton,
  Grid,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from "@mui/material";
import { 
  DataGrid,
  GridActionsCellItem,
  GridToolbar
} from "@mui/x-data-grid";
import { 
  TrendingUp, 
  TrendingDown,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Edit as EditIcon,
  AccountBalanceWallet,
  AttachMoney,
  ShowChart,
  ToggleOn,
  ToggleOff,
  Settings as SettingsIcon
} from "@mui/icons-material";
import { 
  safeCurrency, 
  safeText, 
  safeFirstChar, 
  safePercentage,
  safeIsArray,
  safeMap
} from '../utils/safeUtils';

const Positions = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [portfolioMetrics, setPortfolioMetrics] = useState(null);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [closeQuantity, setCloseQuantity] = useState(0);
  
  // Auto-trading state
  const [showAutoTradeDialog, setShowAutoTradeDialog] = useState(false);
  const [autoTradeSettings, setAutoTradeSettings] = useState({
    autoBuyEnabled: false,
    autoSellEnabled: false,
    buyTargetPrice: 0,
    sellTargetPrice: 0,
    autoBuyQuantity: 0
  });

  const fetchPositions = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get("http://localhost:3002/allPositions");
      
      if (!response.data || !Array.isArray(response.data)) {
        setPositions([]);
        return;
      }
      
      // Remove duplicate positions
      const uniquePositions = response.data.reduce((acc, current) => {
        if (!current || !current.name) return acc;
        
        const existingIndex = acc.findIndex(item => item.name === current.name);
        
        if (existingIndex >= 0) {
          // Keep the one with more recent data
          if (new Date(current.updatedAt || current.createdAt || 0) > 
              new Date(acc[existingIndex].updatedAt || acc[existingIndex].createdAt || 0)) {
            acc[existingIndex] = current;
          }
        } else {
          acc.push(current);
        }
        return acc;
      }, []);
      
      setPositions(uniquePositions);
      
      // Calculate portfolio metrics
      const metrics = calculatePortfolioMetrics(uniquePositions);
      setPortfolioMetrics(metrics);
      
    } catch (err) {
      setError("Failed to fetch positions");
      console.error(err);
      setPositions([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const calculatePortfolioMetrics = (positionsData) => {
    if (!Array.isArray(positionsData) || positionsData.length === 0) {
      return {
        totalValue: 0,
        totalInvested: 0,
        totalPnL: 0,
        totalPnLPercentage: 0,
        profitPositions: 0,
        lossPositions: 0,
        totalPositions: 0
      };
    }

    const totalValue = positionsData.reduce((sum, position) => {
      return sum + ((position.price || 0) * (position.qty || 0));
    }, 0);

    const totalInvested = positionsData.reduce((sum, position) => {
      return sum + ((position.avg || 0) * (position.qty || 0));
    }, 0);

    const totalPnL = totalValue - totalInvested;
    const totalPnLPercentage = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
    
    const profitPositions = positionsData.filter(pos => (pos.price || 0) > (pos.avg || 0)).length;
    const lossPositions = positionsData.length - profitPositions;

    return {
      totalValue,
      totalInvested,
      totalPnL,
      totalPnLPercentage,
      profitPositions,
      lossPositions,
      totalPositions: positionsData.length
    };
  };

  useEffect(() => {
    fetchPositions();
  }, []);

  // Handle close position
  const handleClosePosition = (position) => {
    setSelectedPosition(position);
    setCloseQuantity(position.qty);
    setShowCloseDialog(true);
  };

  // Confirm close position
  const confirmClosePosition = async () => {
    try {
      // Here you would call the backend API to close the position
      // For now, we'll just remove it from the local state
      const updatedPositions = positions.filter(pos => pos._id !== selectedPosition._id);
      setPositions(updatedPositions);
      
      // Recalculate metrics
      const metrics = calculatePortfolioMetrics(updatedPositions);
      setPortfolioMetrics(metrics);
      
      setShowCloseDialog(false);
      setSelectedPosition(null);
      setCloseQuantity(0);
    } catch (error) {
      console.error('Error closing position:', error);
    }
  };

  // Auto-trading functions
  const handleAutoTradeSettings = (position) => {
    setSelectedPosition(position);
    setAutoTradeSettings({
      autoBuyEnabled: position.autoBuyEnabled || false,
      autoSellEnabled: position.autoSellEnabled || false,
      buyTargetPrice: position.buyTargetPrice || 0,
      sellTargetPrice: position.sellTargetPrice || 0,
      autoBuyQuantity: position.autoBuyQuantity || 0
    });
    setShowAutoTradeDialog(true);
  };

  const updateAutoTradeSettings = async () => {
    try {
      const response = await axios.put(`http://localhost:3002/positions/${selectedPosition._id}/autoTrade`, autoTradeSettings);
      
      // Update local state
      const updatedPositions = positions.map(pos => 
        pos._id === selectedPosition._id 
          ? { ...pos, ...autoTradeSettings }
          : pos
      );
      setPositions(updatedPositions);
      
      setShowAutoTradeDialog(false);
      setSelectedPosition(null);
    } catch (error) {
      console.error('Error updating auto-trade settings:', error);
    }
  };

  // Prepare data for DataGrid
  const rows = safeMap(positions, (position, index) => {
    if (!position || typeof position !== 'object') {
      return {
        id: `fallback-${index}`,
        product: "--",
        name: "--",
        qty: 0,
        avg: 0,
        price: 0,
        currentValue: 0,
        pnl: 0,
        pnlPercentage: 0,
        day: "--",
        isLoss: false,
        originalData: {}
      };
    }

    const price = typeof position.price === 'number' ? position.price : 0;
    const qty = typeof position.qty === 'number' ? position.qty : 0;
    const avg = typeof position.avg === 'number' ? position.avg : 0;
    
    const currentValue = price * qty;
    const investedValue = avg * qty;
    const pnl = currentValue - investedValue;
    const pnlPercentage = investedValue > 0 ? (pnl / investedValue) * 100 : 0;
    
    return {
      id: position._id || `${safeText(position.name)}-${index}`,
      product: safeText(position.product),
      name: safeText(position.name),
      qty: qty,
      avg: avg,
      price: price,
      currentValue: currentValue,
      pnl: pnl,
      pnlPercentage: pnlPercentage,
      day: safeText(position.day),
      isLoss: Boolean(position.isLoss),
      originalData: position
    };
  });

  // DataGrid columns
  const columns = [
    {
      field: 'product',
      headerName: 'Product',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={safeText(params.value)}
          size="small"
          variant="outlined"
          sx={{ 
            fontWeight: 600,
            fontSize: '0.85rem',
            height: 28
          }}
        />
      ),
    },
    {
      field: 'name',
      headerName: 'Instrument',
      width: 200,
      renderCell: (params) => {
        const isProfit = params.row.pnl >= 0;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                backgroundColor: isProfit ? 'success.light' : 'error.light',
                fontSize: '16px',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              {safeFirstChar(params.value)}
            </Avatar>
            <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
              {safeText(params.value)}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'qty',
      headerName: 'Quantity',
      width: 100,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'avg',
      headerName: 'Avg Price',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'price',
      headerName: 'LTP',
      width: 120,
      type: 'number',
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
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
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.95rem' }}>
          {safeCurrency(params.value)}
        </Typography>
      ),
    },
    {
      field: 'pnl',
      headerName: 'P&L',
      width: 120,
      type: 'number',
      renderCell: (params) => {
        const isProfit = params.value >= 0;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="body2"
              color={isProfit ? 'success.main' : 'error.main'}
              fontWeight={600}
              sx={{ fontSize: '0.95rem' }}
            >
              {safeCurrency(params.value)}
            </Typography>
            <Chip
              label={safePercentage(params.row.pnlPercentage)}
              color={isProfit ? 'success' : 'error'}
              size="small"
              icon={isProfit ? <TrendingUp sx={{ fontSize: 16 }} /> : <TrendingDown sx={{ fontSize: 16 }} />}
              sx={{ 
                fontSize: '0.85rem',
                height: 28,
                '& .MuiChip-icon': {
                  fontSize: 16
                }
              }}
            />
          </Box>
        );
      },
    },
    {
      field: 'day',
      headerName: 'Day Change',
      width: 120,
      renderCell: (params) => (
        <Typography
          variant="body2"
          color={params.row.isLoss ? 'error.main' : 'success.main'}
          fontWeight={600}
          sx={{ fontSize: '0.95rem' }}
        >
          {safeText(params.value)}
        </Typography>
      ),
    },
    {
      field: 'autoTrade',
      headerName: 'Auto-Trade',
      width: 120,
      renderCell: (params) => {
        const position = params.row.originalData;
        const hasAutoTrade = position.autoBuyEnabled || position.autoSellEnabled;
        return (
          <Chip
            label={hasAutoTrade ? 'Enabled' : 'Disabled'}
            size="small"
            color={hasAutoTrade ? 'success' : 'default'}
            variant={hasAutoTrade ? 'filled' : 'outlined'}
            sx={{ 
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 24
            }}
          />
        );
      },
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 150,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<SettingsIcon />}
          label="Auto-Trade Settings"
          onClick={() => handleAutoTradeSettings(params.row.originalData)}
          color="primary"
        />,
        <GridActionsCellItem
          icon={<CloseIcon />}
          label="Close Position"
          onClick={() => handleClosePosition(params.row.originalData)}
          color="error"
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
            Positions
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Your intraday trading positions
          </Typography>
        </Box>
        
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          startIcon={<RefreshIcon />}
          onClick={fetchPositions}
          sx={{ borderRadius: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Positions ({positions.length})
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
            Your intraday trading positions
          </Typography>
        </Box>
        <Button 
          variant="outlined" 
          startIcon={<RefreshIcon />}
          onClick={fetchPositions}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          Refresh
        </Button>
      </Box>

      {/* Portfolio Summary Cards */}
      {portfolioMetrics && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card className="trading-card" sx={{ 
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
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Total Value
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Current positions value
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {safeCurrency(portfolioMetrics.totalValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card className="trading-card" sx={{ 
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
                    boxShadow: '0 6px 20px rgba(16, 185, 129, 0.3)',
                    border: '2px solid rgba(255,255,255,0.8)'
                  }}>
                    <AttachMoney sx={{ fontSize: 26 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Total P&L
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Profit & Loss
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" sx={{ 
                  fontWeight: 700, 
                  color: portfolioMetrics.totalPnL >= 0 ? 'success.main' : 'error.main' 
                }}>
                  {safeCurrency(portfolioMetrics.totalPnL)}
                </Typography>
                <Typography variant="body2" sx={{ 
                  color: portfolioMetrics.totalPnL >= 0 ? 'success.main' : 'error.main',
                  fontWeight: 600
                }}>
                  {safePercentage(portfolioMetrics.totalPnLPercentage)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card className="trading-card" sx={{ 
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
                background: 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)',
              }
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ 
                    bgcolor: 'error.main', 
                    mr: 2,
                    width: 52,
                    height: 52,
                    boxShadow: '0 6px 20px rgba(239, 68, 68, 0.3)',
                    border: '2px solid rgba(255,255,255,0.8)'
                  }}>
                    <ShowChart sx={{ fontSize: 26 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Profit Positions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {portfolioMetrics.profitPositions} of {portfolioMetrics.totalPositions}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                  {portfolioMetrics.profitPositions}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Loss: {portfolioMetrics.lossPositions}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card className="trading-card" sx={{ 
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
                background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 100%)',
              }
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ 
                    bgcolor: 'secondary.main', 
                    mr: 2,
                    width: 52,
                    height: 52,
                    boxShadow: '0 6px 20px rgba(168, 85, 247, 0.3)',
                    border: '2px solid rgba(255,255,255,0.8)'
                  }}>
                    <TrendingUp sx={{ fontSize: 26 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      Total Positions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active positions
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {portfolioMetrics.totalPositions}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Intraday trading
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {positions.length === 0 ? (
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
              No Active Positions
            </Typography>
            <Typography variant="body1" color="text.secondary">
              You don't have any intraday positions at the moment
            </Typography>
          </CardContent>
        </Card>
      ) : (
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
      )}

      {/* Close Position Dialog */}
      <Dialog open={showCloseDialog} onClose={() => setShowCloseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, color: 'text.primary' }}>
          Close Position - {selectedPosition?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Current Position Details:
            </Typography>
            <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Quantity:</Typography>
                  <Typography variant="body1" fontWeight={600}>{selectedPosition?.qty}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Avg Price:</Typography>
                  <Typography variant="body1" fontWeight={600}>{safeCurrency(selectedPosition?.avg)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">LTP:</Typography>
                  <Typography variant="body1" fontWeight={600}>{safeCurrency(selectedPosition?.price)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">P&L:</Typography>
                  <Typography 
                    variant="body1" 
                    fontWeight={600}
                    color={((selectedPosition?.price || 0) - (selectedPosition?.avg || 0)) >= 0 ? 'success.main' : 'error.main'}
                  >
                    {safeCurrency(((selectedPosition?.price || 0) - (selectedPosition?.avg || 0)) * (selectedPosition?.qty || 0))}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
            <TextField
              fullWidth
              label="Quantity to Close"
              type="number"
              value={closeQuantity}
              onChange={(e) => setCloseQuantity(Math.max(0, Math.min(parseInt(e.target.value) || 0, selectedPosition?.qty || 0)))}
              inputProps={{ min: 0, max: selectedPosition?.qty || 0 }}
              helperText={`Maximum: ${selectedPosition?.qty || 0} shares`}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setShowCloseDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button 
            onClick={confirmClosePosition} 
            variant="contained" 
            color="error"
            sx={{ borderRadius: 2 }}
            disabled={closeQuantity <= 0}
          >
            Close Position
          </Button>
        </DialogActions>
      </Dialog>

      {/* Auto-Trade Settings Dialog */}
      <Dialog open={showAutoTradeDialog} onClose={() => setShowAutoTradeDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, color: 'text.primary' }}>
          Auto-Trade Settings - {selectedPosition?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Configure automatic trading based on price levels
            </Typography>

            {/* Current Position Info */}
            <Box sx={{
              p: 3,
              backgroundColor: '#f8fafc',
              borderRadius: 2,
              border: '1px solid #e5e7eb',
              mb: 3
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}>
                Current Position: {selectedPosition?.name}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Current Price:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    ₹{selectedPosition?.price || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Your Avg Price:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    ₹{selectedPosition?.avg || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Current P&L:</Typography>
                  <Typography variant="h6" sx={{
                    fontWeight: 600,
                    color: ((selectedPosition?.price || 0) - (selectedPosition?.avg || 0)) >= 0 ? 'success.main' : 'error.main'
                  }}>
                    ₹{(((selectedPosition?.price || 0) - (selectedPosition?.avg || 0)) * (selectedPosition?.qty || 0)).toFixed(2)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Quantity:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {selectedPosition?.qty || 0} shares
                  </Typography>
                </Grid>
              </Grid>
            </Box>

            {/* Auto Buy Settings */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  Auto Buy Settings
                </Typography>
                <Button
                  variant={autoTradeSettings.autoBuyEnabled ? "contained" : "outlined"}
                  color="success"
                  size="small"
                  onClick={() => setAutoTradeSettings(prev => ({ ...prev, autoBuyEnabled: !prev.autoBuyEnabled }))}
                  startIcon={autoTradeSettings.autoBuyEnabled ? <ToggleOn /> : <ToggleOff />}
                >
                  {autoTradeSettings.autoBuyEnabled ? 'ENABLED' : 'DISABLED'}
                </Button>
              </Box>

              {autoTradeSettings.autoBuyEnabled && (
                <Box sx={{
                  p: 2,
                  backgroundColor: '#f0f9ff',
                  borderRadius: 2,
                  border: '1px solid #0ea5e9'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    When stock price reaches this level, automatically buy more shares:
                  </Typography>

                  <TextField
                    fullWidth
                    label="Target Price (₹)"
                    type="number"
                    value={autoTradeSettings.buyTargetPrice || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setAutoTradeSettings(prev => ({ 
                        ...prev, 
                        buyTargetPrice: value === '' ? 0 : parseFloat(value) || 0 
                      }));
                    }}
                    helperText={`Current price: ₹${selectedPosition?.price || 0} | When price reaches this level, auto-buy will trigger`}
                    inputProps={{ min: 0, step: 0.01 }}
                    sx={{ mb: 2 }}
                  />

                  <TextField
                    fullWidth
                    label="How many shares to buy?"
                    type="number"
                    value={autoTradeSettings.autoBuyQuantity || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setAutoTradeSettings(prev => ({ 
                        ...prev, 
                        autoBuyQuantity: value === '' ? 0 : parseInt(value) || 0 
                      }));
                    }}
                    helperText="Number of shares to purchase when threshold is hit"
                    inputProps={{ min: 1 }}
                  />

                  {/* Preview */}
                  {autoTradeSettings.buyTargetPrice > 0 && autoTradeSettings.autoBuyQuantity > 0 && (
                    <Box sx={{ mt: 2, p: 2, backgroundColor: '#ffffff', borderRadius: 1, border: '1px solid #d1d5db' }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Auto-buy Preview:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        When price reaches ₹{autoTradeSettings.buyTargetPrice}, buy {autoTradeSettings.autoBuyQuantity} shares
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Current: ₹{selectedPosition?.price || 0} → Target: ₹{autoTradeSettings.buyTargetPrice}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

            {/* Auto Sell Settings */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  Auto Sell Settings
                </Typography>
                <Button
                  variant={autoTradeSettings.autoSellEnabled ? "contained" : "outlined"}
                  color="error"
                  size="small"
                  onClick={() => setAutoTradeSettings(prev => ({ ...prev, autoSellEnabled: !prev.autoSellEnabled }))}
                  startIcon={autoTradeSettings.autoSellEnabled ? <ToggleOn /> : <ToggleOff />}
                >
                  {autoTradeSettings.autoSellEnabled ? 'ENABLED' : 'DISABLED'}
                </Button>
              </Box>

              {autoTradeSettings.autoSellEnabled && (
                <Box sx={{
                  p: 2,
                  backgroundColor: '#fef2f2',
                  borderRadius: 2,
                  border: '1px solid #ef4444'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    When stock price drops to this level, automatically sell all shares:
                  </Typography>

                  <TextField
                    fullWidth
                    label="Target Price (₹)"
                    type="number"
                    value={autoTradeSettings.sellTargetPrice || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setAutoTradeSettings(prev => ({ 
                        ...prev, 
                        sellTargetPrice: value === '' ? 0 : parseFloat(value) || 0 
                      }));
                    }}
                    helperText={`Current price: ₹${selectedPosition?.price || 0} | When price drops to this level, auto-sell will trigger`}
                    inputProps={{ min: 0, step: 0.01 }}
                  />

                  {/* Preview */}
                  {autoTradeSettings.sellTargetPrice > 0 && (
                    <Box sx={{ mt: 2, p: 2, backgroundColor: '#ffffff', borderRadius: 1, border: '1px solid #d1d5db' }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Auto-sell Preview:
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        When price drops to ₹{autoTradeSettings.sellTargetPrice}, sell all {selectedPosition?.qty || 0} shares
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Current: ₹{selectedPosition?.price || 0} → Target: ₹{autoTradeSettings.sellTargetPrice}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                Auto-trading will monitor your position every 30 seconds and execute trades when price targets are reached.
                <br />
                • Auto-buy: Purchases the specified quantity when stock price reaches the target level (adds to holdings)
                <br />
                • Auto-sell: Closes the entire position when stock price drops to the target level
                <br />
                • Example: If stock is ₹400, set buy target ₹405+ to buy when price rises
              </Typography>
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setShowAutoTradeDialog(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={updateAutoTradeSettings}
            variant="contained"
            color="primary"
            sx={{ borderRadius: 2 }}
          >
            Save Settings
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Positions;