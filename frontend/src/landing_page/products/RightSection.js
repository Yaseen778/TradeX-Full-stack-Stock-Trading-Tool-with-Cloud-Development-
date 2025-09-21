// import React from "react";

// function RightSection({ imageURL, productName, productDesription, learnMore }) {
//   return (
//     <div className="container mt-5">
//       <div className="row">
//         <div className="col-6 p-5 mt-5">
//           <h1>{productName}</h1>
//           <p>{productDesription}</p>
//           <div>
//             <a href={learnMore}>Learn More</a>
//           </div>
//         </div>
//         <div className="col-6">
//           <img src={imageURL} />
//         </div>
//       </div>
//     </div>
//   );
// }

// export default RightSection;
import React from "react";

function RightSection({ imageURL, productName, productDescription, learnMore }) {
  return (
    <div className="container my-5">
      <div
        className="row align-items-center flex-column-reverse flex-md-row"
        style={{
          backgroundColor: "#f9fafb",
          borderRadius: "16px",
          boxShadow: "0 8px 16px rgba(0,0,0,0.05)",
          padding: "40px 20px",
        }}
      >
        <div className="col-12 col-md-6 mt-4 mt-md-0">
          <h2 className="fw-bold">{productName}</h2>
          <p className="text-muted mt-3">{productDescription}</p>
          <a
            href={learnMore}
            className="btn btn-outline-primary mt-3"
            style={{ minWidth: "140px" }}
          >
            Learn More
          </a>
        </div>

        <div className="col-12 col-md-6 text-center">
          <img
            src={imageURL}
            alt={productName}
            style={{ maxWidth: "100%", borderRadius: "12px" }}
          />
        </div>
      </div>
    </div>
  );
}

export default RightSection;
