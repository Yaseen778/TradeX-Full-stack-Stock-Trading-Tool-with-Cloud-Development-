import React from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AccountBalanceWallet,
  AttachMoney,
  ShowChart,
  ShoppingCart,
  Refresh,
  Star,
  StarBorder,
} from '@mui/icons-material';

// Professional Trading Card Component
export const TradingCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'primary', 
  trend = null, 
  trendValue = null,
  isLoading = false,
  onClick,
  children 
}) => {
  const getColorScheme = (color) => {
    const schemes = {
      primary: {
        bg: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
        border: 'rgba(30, 58, 138, 0.1)',
        icon: 'primary.main',
        accent: '#3b82f6',
      },
      success: {
        bg: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
        border: 'rgba(5, 150, 105, 0.1)',
        icon: 'success.main',
        accent: '#10b981',
      },
      error: {
        bg: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
        border: 'rgba(220, 38, 38, 0.1)',
        icon: 'error.main',
        accent: '#ef4444',
      },
      warning: {
        bg: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
        border: 'rgba(217, 119, 6, 0.1)',
        icon: 'warning.main',
        accent: '#f59e0b',
      },
      neutral: {
        bg: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
        border: 'rgba(107, 114, 128, 0.1)',
        icon: 'grey.500',
        accent: '#9ca3af',
      },
    };
    return schemes[color] || schemes.primary;
  };

  const colorScheme = getColorScheme(color);

  return (
    <Card
      sx={{
        height: '100%',
        borderRadius: 4,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: `1px solid ${colorScheme.border}`,
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: colorScheme.bg,
        },
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            sx={{
              bgcolor: colorScheme.icon,
              mr: 2,
              width: 52,
              height: 52,
              boxShadow: `0 6px 20px ${colorScheme.accent}40`,
              border: '2px solid rgba(255,255,255,0.8)',
            }}
          >
            {icon}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.95rem' }}>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {subtitle}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {isLoading ? (
            <Box sx={{ mb: 2 }}>
              <LinearProgress sx={{ borderRadius: 2, height: 8 }} />
            </Box>
          ) : (
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                mb: 1,
                color: 'text.primary',
                fontSize: '2rem',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {value}
            </Typography>
          )}

          {trend && trendValue && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="body2"
                color={trend === 'up' ? 'success.main' : 'error.main'}
                sx={{ fontWeight: 600, fontSize: '0.875rem' }}
              >
                {trendValue}
              </Typography>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: trend === 'up' ? '#10b981' : '#ef4444',
                  animation: 'pulse 2s infinite',
                }}
              />
            </Box>
          )}
        </Box>

        {children}
      </CardContent>
    </Card>
  );
};

// Stock Card Component for Marketplace
export const StockCard = ({ 
  stock, 
  onBuy, 
  onAddToWatchlist, 
  isInWatchlist = false,
  isLoading = false 
}) => {
  const isPositive = stock.change && stock.change.startsWith('+');
  const changeColor = isPositive ? 'success.main' : 'error.main';
  const trendIcon = isPositive ? <TrendingUp /> : <TrendingDown />;

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        transition: 'all 0.2s ease-in-out',
        cursor: 'pointer',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                backgroundColor: 'primary.main',
                fontSize: '16px',
                fontWeight: 600,
              }}
            >
              {stock.symbol?.charAt(0) || '?'}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                {stock.symbol}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                {stock.name}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToWatchlist?.(stock);
                }}
                sx={{ color: isInWatchlist ? 'warning.main' : 'text.secondary' }}
              >
                {isInWatchlist ? <Star /> : <StarBorder />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            ₹{stock.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '--'}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {trendIcon}
            <Typography variant="body2" color={changeColor} sx={{ fontWeight: 600 }}>
              {stock.change || '--'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Chip
            label={stock.sector || 'General'}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.75rem' }}
          />
          <Typography variant="caption" color="text.secondary">
            Vol: {stock.volume || '--'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Tooltip title="Buy Stock">
              <IconButton
                fullWidth
                variant="contained"
                onClick={(e) => {
                  e.stopPropagation();
                  onBuy?.(stock);
                }}
                disabled={isLoading}
                sx={{
                  backgroundColor: 'success.main',
                  color: 'white',
                  borderRadius: 2,
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'success.dark',
                  },
                }}
              >
                <ShoppingCart sx={{ fontSize: 18, mr: 1 }} />
                Buy
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

// Portfolio Summary Card
export const PortfolioSummaryCard = ({ 
  title, 
  value, 
  change, 
  changePercent, 
  icon, 
  color = 'primary',
  isLoading = false 
}) => {
  const isPositive = change >= 0;
  const trendColor = isPositive ? 'success.main' : 'error.main';

  return (
    <TradingCard
      title={title}
      value={value}
      subtitle="LIVE"
      icon={icon}
      color={color}
      trend={isPositive ? 'up' : 'down'}
      trendValue={changePercent}
      isLoading={isLoading}
    >
      <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Change
          </Typography>
          <Typography
            variant="body2"
            color={trendColor}
            sx={{ fontWeight: 600 }}
          >
            {change >= 0 ? '+' : ''}₹{Math.abs(change).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </Typography>
        </Box>
      </Box>
    </TradingCard>
  );
};

// Loading Skeleton Card
export const LoadingCard = () => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 4,
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
      border: '1px solid rgba(0, 0, 0, 0.05)',
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            backgroundColor: 'rgba(0,0,0,0.1)',
            mr: 2,
          }}
        />
        <Box sx={{ flex: 1 }}>
          <Box sx={{ width: '60%', height: 16, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 1, mb: 1 }} />
          <Box sx={{ width: '40%', height: 12, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 1 }} />
        </Box>
      </Box>
      <Box sx={{ width: '80%', height: 32, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 1, mb: 2 }} />
      <Box sx={{ width: '50%', height: 16, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 1 }} />
    </CardContent>
  </Card>
);

export default {
  TradingCard,
  StockCard,
  PortfolioSummaryCard,
  LoadingCard,
};

