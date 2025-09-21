// import React from "react";

// function Hero() {
//   return (
//     <div className="container border-bottom mb-5">
//       <div className="text-center mt-5 p-3">
//         <h1>Technology</h1>
//         <h3 className="text-muted mt-3 fs-4">
//           Sleek, modern and intuitive trading platforms
//         </h3>
//         <p className="mt-3 mb-5">
//           Check out our{" "}
//           <a href="" style={{ textDecoration: "none" }}>
//             investment offerings{" "}
//             <i class="fa fa-long-arrow-right" aria-hidden="true"></i>
//           </a>
//         </p>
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
        background: "linear-gradient(to right, #f4f7f9, #eef1f5)",
        paddingTop: "60px",
        paddingBottom: "60px",
      }}
    >
      <div className="container text-center border-bottom">
        <h1 className="fw-bold">Technology</h1>
        <h3 className="text-muted mt-3 fs-4">
          Sleek, modern, and intuitive trading platforms
        </h3>

        <p className="mt-4 fs-6">
          Check out our{" "}
          <a
            href="#"
            style={{
              textDecoration: "none",
              color: "#007bff",
              fontWeight: "500",
            }}
          >
            investment offerings{" "}
            <i className="fa fa-arrow-right" aria-hidden="true"></i>
          </a>
        </p>
      </div>
    </div>
  );
}

export default Hero;
