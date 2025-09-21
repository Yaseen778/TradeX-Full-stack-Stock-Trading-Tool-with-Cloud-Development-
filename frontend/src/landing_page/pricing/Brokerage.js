// import React from "react";

// function Brokerage() {
//   return (
//     <div className="container">
//       <div className="row p-5 mt-5 text-center border-top">
//         <div className="col-8 p-4">
//           <a href="" style={{ textDecoration: "none" }}>
//             <h3 className="fs-5">Brokerage calculator</h3>
//           </a>
//           <ul
//             style={{ textAlign: "left", lineHeight: "2.5", fontSize: "12px" }}
//             className="text-mut"
//           >
//             <li>
//               Call & Trade and RMS auto-squareoff:Additional charges of ₹50 +
//               GST per order.
//             </li>
//             <li>Digital contract notes will be sent via e-mail.</li>
//             <li>
//               Physical copies of contract notes, if required, shall be charged
//               ₹20 per contract note. Courier charges apply.
//             </li>
//             <li>
//               For NRI account (non-PIS), 0.5% or ₹100 per executed order for
//               equity (whichever is lower).
//             </li>
//             <li>
//               For NRI account (PIS), 0.5% or ₹200 per executed order for equity
//               (whichever is lower).
//             </li>
//             <li>
//               If the account is in debit balance, any order placed will be
//               charged ₹40 per executed order instead of ₹20 per executed order.
//             </li>
//           </ul>
//         </div>
//         <div className="col-4 p-4">
//           <a href="" style={{ textDecoration: "none" }}>
//             <h3 className="fs-5">List of charges</h3>
//           </a>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Brokerage;
import React from "react";

function Brokerage() {
  return (
    <div className="container my-5">
      <div className="row py-5 border-top text-center justify-content-center">

        <div className="col-md-8 mb-4">
          <div
            style={{
              background: "#f8f9fa",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              padding: "30px",
              textAlign: "left",
            }}
          >
            <a href="#" style={{ textDecoration: "none" }}>
              <h4 className="mb-4 text-primary">Brokerage Calculator</h4>
            </a>
            <ul style={{ lineHeight: "2", fontSize: "14px" }} className="text-muted">
              <li>
                Call & Trade and RMS auto-squareoff: Additional charges of ₹50 + GST per order.
              </li>
              <li>Digital contract notes will be sent via e-mail.</li>
              <li>
                Physical copies of contract notes (if required) will be charged ₹20 per note.
              </li>
              <li>
                For NRI (non-PIS) accounts: 0.5% or ₹100 per executed order (whichever is lower).
              </li>
              <li>
                For NRI (PIS) accounts: 0.5% or ₹200 per executed order (whichever is lower).
              </li>
              <li>
                Orders with a debit balance will be charged ₹40 per executed order instead of ₹20.
              </li>
            </ul>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div
            style={{
              background: "#f1f3f5",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              padding: "30px",
              height: "100%",
            }}
          >
            <a href="#" style={{ textDecoration: "none" }}>
              <h4 className="text-success">View Full List of Charges</h4>
            </a>
            <p className="text-muted mt-3" style={{ fontSize: "14px" }}>
              Know more about SEBI, exchange, and DP charges applicable to all types of accounts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Brokerage;
