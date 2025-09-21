// import React from "react";

// function Footer() {
//   return (
//     <footer style={{ backgroundColor: "rgb(250, 250, 250)" }}>
//       <div className="container border-top mt-5">
//         <div className="row mt-5">
//           <div className="col">
//             <img src="media/images/logo.svg" style={{ width: "50%" }} />
//             <p>
//               &copy; 2020 - 2024, Not TradeX Broking Ltd. All rights reserved.
//             </p>
//           </div>
//           <div className="col">
//             <p>Company</p>
//             <a href="">About</a>
//             <br />
//             <a href="">Products</a>
//             <br />
//             <a href="">Pricing</a>
//             <br />
//             <a href="">Referral programme</a>
//             <br />
//             <a href="">Careers</a>
//             <br />
//             <a href="">TradeX.tech</a>
//             <br />
//             <a href="">Press & media</a>
//             <br />
//             <a href="">TradeX cares (CSR)</a>
//             <br />
//           </div>
//           <div className="col">
//             <p>Support</p>
//             <a href="">Contact</a>
//             <br />
//             <a href="">Support portal</a>
//             <br />
//             <a href="">Z-Connect blog</a>
//             <br />
//             <a href="">List of charges</a>
//             <br />
//             <a href="">Downloads & resources</a>
//             <br />
//           </div>
//           <div className="col">
//             <p>Account</p>
//             <a href="">Open an account</a>
//             <br />
//             <a href="">Fund transfer</a>
//             <br />
//             <a href="">60 day challenge</a>
//             <br />
//           </div>
//         </div>
//         <div className="mt-5 text-muted" style={{ fontSize: "14px" }}>
//           <p>
//             TradeX Broking Ltd.: Member of NSE​ &​ BSE – SEBI Registration no.:
//             INZ000031633 CDSL: Depository services through TradeX Securities
//             Pvt. Ltd. – SEBI Registration no.: IN-DP-100-2015 Commodity Trading
//             through TradeX Commodities Pvt. Ltd. MCX: 46025 – SEBI Registration
//             no.: INZ000038238 Registered Address: TradeX Broking Ltd.,
//             #153/154, 4th Cross, Dollars Colony, Opp. Clarence Public School,
//             J.P Nagar 4th Phase, Bengaluru - 560078, Karnataka, India. For any
//             complaints pertaining to securities broking please write to
//             complaints@TradeX.com, for DP related to dp@TradeX.com. Please
//             ensure you carefully read the Risk Disclosure Document as prescribed
//             by SEBI | ICF
//           </p>

//           <p>
//             Procedure to file a complaint on SEBI SCORES: Register on SCORES
//             portal. Mandatory details for filing complaints on SCORES: Name,
//             PAN, Address, Mobile Number, E-mail ID. Benefits: Effective
//             Communication, Speedy redressal of the grievances
//           </p>

//           <p>
//             Investments in securities market are subject to market risks; read
//             all the related documents carefully before investing.
//           </p>

//           <p>
//             "Prevent unauthorised transactions in your account. Update your
//             mobile numbers/email IDs with your stock brokers. Receive
//             information of your transactions directly from Exchange on your
//             mobile/email at the end of the day. Issued in the interest of
//             investors. KYC is one time exercise while dealing in securities
//             markets - once KYC is done through a SEBI registered intermediary
//             (broker, DP, Mutual Fund etc.), you need not undergo the same
//             process again when you approach another intermediary." Dear
//             Investor, if you are subscribing to an IPO, there is no need to
//             issue a cheque. Please write the Bank account number and sign the
//             IPO application form to authorize your bank to make payment in case
//             of allotment. In case of non allotment the funds will remain in your
//             bank account. As a business we don't give stock tips, and have not
//             authorized anyone to trade on behalf of others. If you find anyone
//             claiming to be part of TradeX and offering such services, please
//             create a ticket here.
//           </p>
//         </div>
//       </div>
//     </footer>
//   );
// }

// export default Footer;
import React from "react";

function Footer() {
  return (
    <footer
      style={{
        background: "#121212",
        color: "#e0e0e0",
        paddingTop: "60px",
        paddingBottom: "40px",
        fontSize: "14px",
      }}
    >
      <div className="container">
        <div className="row text-start">
          <div className="col-md-3 mb-4">
            <img
              src="media/images/logo.svg"
              alt="Logo"
              style={{ width: "140px", filter: "brightness(0) invert(1)" }}
            />
            <p className="mt-3 text-secondary">
              &copy; 2020 - 2024, TradeX Broking Ltd. All rights reserved.
            </p>
          </div>

          <div className="col-md-3 mb-4">
            <h5 style={{ color: "#ffffff" }}>Company</h5>
            {[
              "About",
              "Products",
              "Pricing",
              "Referral Programme",
              "Careers",
              "TradeX.tech",
              "Press & Media",
              "TradeX Cares (CSR)",
            ].map((item, i) => (
              <a
                href="#"
                key={i}
                style={{
                  display: "block",
                  color: "#bbbbbb",
                  textDecoration: "none",
                  margin: "6px 0",
                }}
              >
                {item}
              </a>
            ))}
          </div>

          <div className="col-md-3 mb-4">
            <h5 style={{ color: "#ffffff" }}>Support</h5>
            {[
              "Contact",
              "Support Portal",
              "Z-Connect Blog",
              "List of Charges",
              "Resources & Downloads",
            ].map((item, i) => (
              <a
                href="#"
                key={i}
                style={{
                  display: "block",
                  color: "#bbbbbb",
                  textDecoration: "none",
                  margin: "6px 0",
                }}
              >
                {item}
              </a>
            ))}
          </div>

          <div className="col-md-3 mb-4">
            <h5 style={{ color: "#ffffff" }}>Account</h5>
            {["Open an Account", "Fund Transfer", "60 Day Challenge"].map(
              (item, i) => (
                <a
                  href="#"
                  key={i}
                  style={{
                    display: "block",
                    color: "#bbbbbb",
                    textDecoration: "none",
                    margin: "6px 0",
                  }}
                >
                  {item}
                </a>
              )
            )}
          </div>
        </div>

        <hr style={{ borderColor: "#444" }} />

        <div className="text-secondary mt-4 small">
          <p>
            TradeX Broking Ltd.: Member of NSE & BSE – SEBI Reg. No.:
            INZ000031633. CDSL: IN-DP-100-2015. MCX: 46025.
          </p>
          <p>
            Contact:{" "}
            <a href="mailto:complaints@tradex.com" style={{ color: "#999" }}>
              complaints@tradex.com
            </a>{" "}
            /{" "}
            <a href="mailto:dp@tradex.com" style={{ color: "#999" }}>
              dp@tradex.com
            </a>
          </p>
          <p>
            Market investments carry risks. Read all documents before investing.
            KYC is mandatory. We do not offer stock tips or handle trades for
            clients.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

