// import React from "react";

// function LeftSection({
//   imageURL,
//   productName,
//   productDesription,
//   tryDemo,
//   learnMore,
//   googlePlay,
//   appStore,
// }) {
//   return (
//     <div className="container mt-5">
//       <div className="row">
//         <div className="col-6">
//           <img src={imageURL} />
//         </div>
//         <div className="col-6 p-5 mt-5">
//           <h1>{productName}</h1>
//           <p>{productDesription}</p>
//           <div>
//             <a href={tryDemo}>Try Demo</a>
//             <a href={learnMore} style={{ marginLeft: "50px" }}>
//               Learn More
//             </a>
//           </div>
//           <div className="mt-3">
//             <a href={googlePlay}>
//               <img src="media/images/googlePlayBadge.svg" />
//             </a>
//             <a href={appStore}>
//               <img
//                 src="media/images/appstoreBadge.svg"
//                 style={{ marginLeft: "50px" }}
//               />
//             </a>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default LeftSection;
import React from "react";

function LeftSection({
  imageURL,
  productName,
  productDescription,
  tryDemo,
  learnMore,
  googlePlay,
  appStore,
}) {
  return (
    <div className="container my-5">
      <div
        className="row align-items-center"
        style={{
          backgroundColor: "#f9fafb",
          borderRadius: "16px",
          boxShadow: "0 8px 16px rgba(0,0,0,0.05)",
          padding: "40px 20px",
        }}
      >
        <div className="col-12 col-md-6 text-center mb-4 mb-md-0">
          <img
            src={imageURL}
            alt={productName}
            style={{ maxWidth: "100%", borderRadius: "12px" }}
          />
        </div>

        <div className="col-12 col-md-6">
          <h2 className="fw-bold">{productName}</h2>
          <p className="text-muted mt-3">{productDescription}</p>

          <div className="mt-4">
            <a
              href={tryDemo}
              className="btn btn-primary me-3"
              style={{ minWidth: "120px" }}
            >
              Try Demo
            </a>
            <a
              href={learnMore}
              className="btn btn-outline-secondary"
              style={{ minWidth: "120px" }}
            >
              Learn More
            </a>
          </div>

          <div className="mt-4">
            <a href={googlePlay}>
              <img
                src="media/images/googlePlayBadge.svg"
                alt="Google Play"
                style={{ height: "40px", marginRight: "20px" }}
              />
            </a>
            <a href={appStore}>
              <img
                src="media/images/appstoreBadge.svg"
                alt="App Store"
                style={{ height: "40px" }}
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeftSection;
