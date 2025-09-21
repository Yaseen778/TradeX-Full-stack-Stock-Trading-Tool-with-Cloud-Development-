// import React from "react";

// function Hero() {
//   return (
//     <section className="container-fluid" id="supportHero">
//       <div className="p-5 " id="supportWrapper">
//         <h4>Support Portal</h4>
//         <a href="">Track Tickets</a>
//       </div>
//       <div className="row p-5 m-3">
//         <div className="col-6 p-3">
//           <h1 className="fs-3">
//             Search for an answer or browse help topics to create a ticket
//           </h1>
//           <input placeholder="Eg. how do I activate F&O" />
//           <br />
//           <a href="">Track account opening</a>
//           <a href="">Track segment activation</a>
//           <a href="">Intraday margins</a>
//           <a href="">Kite user manual</a>
//         </div>
//         <div className="col-6 p-3">
//           <h1 className="fs-3">Featured</h1>
//           <ol>
//             <li>
//               <a href="">Current Takeovers and Delisting - January 2024</a>
//             </li>
//             <li>
//               <a href="">Latest Intraday leverages - MIS & CO</a>
//             </li>
//           </ol>
//         </div>
//       </div>
//     </section>
//   );
// }

// export default Hero;
import React from "react";

function Hero() {
  return (
    <section className="container-fluid" style={{ backgroundColor: "#387ed1", color: "white" }}>
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
          <h2 className="fw-bold">Support Portal</h2>
          <a href="#" className="text-white text-decoration-underline">
            Track Tickets
          </a>
        </div>

        <div className="row g-5 align-items-start">
          {/* Left Column */}
          <div className="col-12 col-md-6">
            <h3 className="mb-3">
              Search for an answer or browse help topics to create a ticket
            </h3>
            <input
              type="text"
              placeholder="E.g. how do I activate F&O"
              className="form-control mb-4"
              style={{
                padding: "16px",
                fontSize: "16px",
                borderRadius: "10px",
                border: "none",
              }}
            />
            <div className="d-flex flex-column gap-2">
              <a href="#" className="text-white text-decoration-underline">
                Track account opening
              </a>
              <a href="#" className="text-white text-decoration-underline">
                Track segment activation
              </a>
              <a href="#" className="text-white text-decoration-underline">
                Intraday margins
              </a>
              <a href="#" className="text-white text-decoration-underline">
                Kite user manual
              </a>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-12 col-md-6">
            <h3 className="mb-3">Featured</h3>
            <ol className="text-white ps-3" style={{ lineHeight: "2" }}>
              <li>
                <a href="#" className="text-white text-decoration-underline">
                  Current Takeovers and Delisting - January 2024
                </a>
              </li>
              <li>
                <a href="#" className="text-white text-decoration-underline">
                  Latest Intraday leverages - MIS & CO
                </a>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;


