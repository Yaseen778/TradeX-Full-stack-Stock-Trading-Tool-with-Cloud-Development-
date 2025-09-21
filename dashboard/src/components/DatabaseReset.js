import React, { useState } from "react";
import axios from "axios";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Alert,
  CircularProgress
} from "@mui/material";
import { Warning as WarningIcon } from "@mui/icons-material";

const DatabaseReset = ({ onReset }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleReset = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      
      const response = await axios.delete("http://localhost:3002/resetDatabase");
      
      setSuccess("Database reset successfully! All holdings, orders, and positions have been cleared.");
      setOpen(false);
      
      // Call the onReset callback to refresh parent components
      if (onReset) {
        onReset();
      }
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(""), 5000);
      
    } catch (error) {
      console.error("Database reset error:", error);
      setError(error.response?.data?.message || "Failed to reset database");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="outlined"
        color="error"
        startIcon={<WarningIcon />}
        onClick={() => setOpen(true)}
        sx={{ mb: 2 }}
      >
        Reset Database
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600, color: 'error.main' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningIcon color="error" />
            Reset Database
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to reset the database? This action will:
          </Typography>
          <Box component="ul" sx={{ pl: 2, mb: 2 }}>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              Delete all holdings
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              Delete all orders
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 1 }}>
              Delete all positions
            </Typography>
          </Box>
          <Alert severity="warning" sx={{ mt: 2 }}>
            This action cannot be undone. You will need to buy stocks from the Marketplace to rebuild your portfolio.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleReset} 
            color="error" 
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <WarningIcon />}
          >
            {loading ? 'Resetting...' : 'Reset Database'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DatabaseReset;









