import React from "react";
import { Box } from "@mui/material";

const AuthLayout = ({ children }) => {
  return (
    <Box
      className="auth-container"
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Box
        className="auth-card"
        sx={{
          width: "100%",
          maxWidth: 400,
          backgroundColor: "white",
          borderRadius: 2,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
          padding: 3,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default AuthLayout;
