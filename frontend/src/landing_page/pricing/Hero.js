import React from "react";

function Hero() {
  return (
    <div
      style={{
        background: "linear-gradient(to right, #eef2f3, #d9e2ec)",
        paddingTop: "60px",
        paddingBottom: "60px",
      }}
    >
      <div className="container text-center">
        <h1 className="fw-bold">Pricing</h1>
        <h3 className="text-muted mt-3 fs-5">
          Free equity investments and flat ₹20 intraday and F&O trades
        </h3>

        <div className="row mt-5 g-4">
          <div className="col-md-4">
            <div
              className="p-4 shadow-sm rounded-4 h-100"
              style={{
                backgroundColor: "#fff",
                transition: "transform 0.3s ease",
              }}
            >
              <img
                src="media/images/pricingEquity.svg"
                alt="Equity"
                style={{ width: "60px", marginBottom: "20px" }}
              />
              <h5 className="fw-semibold">Free Equity Delivery</h5>
              <p className="text-muted mt-2">
                All equity delivery investments (NSE, BSE) are absolutely free — ₹0 brokerage.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="p-4 shadow-sm rounded-4 h-100"
              style={{
                backgroundColor: "#fff",
                transition: "transform 0.3s ease",
              }}
            >
              <img
                src="media/images/intradayTrades.svg"
                alt="Intraday"
                style={{ width: "60px", marginBottom: "20px" }}
              />
              <h5 className="fw-semibold">Intraday & F&O Trades</h5>
              <p className="text-muted mt-2">
                Flat ₹20 or 0.03% per executed order on intraday trades across equity, currency, and commodities.
              </p>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className="p-4 shadow-sm rounded-4 h-100"
              style={{
                backgroundColor: "#fff",
                transition: "transform 0.3s ease",
              }}
            >
              <img
                src="media/images/pricingEquity.svg"
                alt="Mutual Funds"
                style={{ width: "60px", marginBottom: "20px" }}
              />
              <h5 className="fw-semibold">Free Direct MF</h5>
              <p className="text-muted mt-2">
                All direct mutual fund investments are free — ₹0 commissions & no DP charges.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Hero;

