// import React from "react";

// function Hero() {
//   return (
//     <div className="container">
//       <div className="row p-5 mt-5 mb-5">
//         <h1 className="fs-2 text-center">
//           We pioneered the discount broking model in India
//           <br />
//           Now, we are breaking ground with our technology.
//         </h1>
//       </div>

//       <div
//         className="row p-5 mt-5 border-top text-muted"
//         style={{ lineHeight: "1.8", fontSize: "1.2em" }}
//       >
//         <div className="col-6 p-5">
//           <p>
//             We launched TradeX on August 15th, 2025 with a clear mission to eliminate the barriers that traders and investors face in India when it comes to cost, support, and technology.TradeX is built to be a next-generation trading platform that combines modern design with powerful tools all while keeping things simple and affordable.
//             As an MCA student and passionate full-stack developer, I created TradeX using the MERN stack, with a focus on performance, user experience, and innovation.
//           </p>
        
//         </div>
//         <div className="col-6 p-5">
//           <p>
//             TradeX is more than just a project it’s my way of applying everything I’ve learned as an MCA student to solve real-world problems in the trading space.
//           </p>
//           <p>
//             {/* <a href="" style={{ textDecoration: "none" }}>
//               Rainmatter
//             </a> */}
//              While still in its early stages, the app reflects my passion for technology, finance, and building user-focused solutions.
//           </p>
//           <p>
//             There's always something new in the works — from refining the UI to integrating smarter tools. Stay connected to see how TradeX evolves with every update.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Hero;
import React from "react";

function Hero() {
  return (
    <div
      style={{
        background: "linear-gradient(to right, #f4f7f9, #e1e8ed)",
        padding: "60px 0",
      }}
    >
      <div className="container">
        <div className="text-center mb-5 px-3">
          <h1 className="fw-bold fs-2">
            We pioneered the discount broking model in India
            <br />
            <span style={{ color: "#0d6efd" }}>
              Now, we are breaking ground with our technology.
            </span>
          </h1>
        </div>

        <div className="row px-3 px-md-5 text-muted" style={{ fontSize: "1.1rem", lineHeight: "1.9" }}>
          <div className="col-md-6 mb-4">
            <p>
              We launched <strong>TradeX</strong> on August 15th, 2025 with a clear mission: to eliminate
              the barriers traders and investors face in India — cost, support, and technology.
            </p>
            <p>
              Built as a next-gen trading platform, TradeX blends modern design with powerful tools — 
              keeping things intuitive, fast, and affordable.
            </p>
            <p>
              As an <strong>MCA student</strong> and passionate full-stack developer, I created TradeX 
              using the MERN stack with a strong focus on performance, UX, and innovation.
            </p>
          </div>

          <div className="col-md-6 mb-4">
            <p>
              TradeX is more than just a project — it's my way of applying everything I've learned 
              as a developer to solve real-world problems in trading.
            </p>
            <p>
              While still early in its journey, the app reflects my passion for technology, finance, 
              and building user-focused solutions.
            </p>
            <p>
              There's always something new in the works — from refining the UI to integrating 
              smarter tools. Stay tuned as TradeX evolves with every update.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
