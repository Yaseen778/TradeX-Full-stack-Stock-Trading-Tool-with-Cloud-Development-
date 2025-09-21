// import React from "react";

// function Team() {
//   return (
//     <div className="container">
//       <div className="row p-3 mt-5 border-top">
//         <h1 className="text-center ">People</h1>
//       </div>

//       <div
//         className="row p-3 text-muted"
//         style={{ lineHeight: "1.8", fontSize: "1.2em" }}
//       >
//         <div className="col-6 p-3 text-center">
//           {/* <img
//             src="media/images/Yaseen khan.png"
//             style={{ borderRadius: "100%", width: "45%" }}
//           /> */}
//               <img
//                 src="media/images/Yaseen khan.png"
//                 alt="Yaseen Khan"
//                 style={{
//                   borderRadius: "50%",
//                   width: "350px",
//                   height: "350px",
//                   objectFit: "cover",
//                   transition: "transform 0.3s ease"
//                 }}
//                 onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
//                 onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
// />
//           <h4 className="mt-5">Yaseen Khan</h4>
//           <h6>Founder, CEO</h6>
//         </div>
//         <div className="col-6 p-3">
//           <p>
//             Yaseen Khan is an MCA student and passionate full-stack developer who built TradeX to simplify stock trading for new and experienced investors. Inspired by real-world trading challenges, he designed this app to make brokerage, pricing, and product discovery transparent and accessible
//           </p>
//           <p>
//               A firm believer in the power of data , Yaseen used the MERN stack to deliver speed and scalability. He hopes to help empower everyday traders to make smarter investment decisions.
            
//           </p>
//           <p>When not coding, you'll find him exploring the latest in web tech—or playing strategy games for fun and focus</p>
//           <p>
//             Connect on <a href="">Homepage</a> / <a href="">TradingQnA</a> /{" "}
//             <a href="">Twitter</a>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Team;
import React from "react";

function Team() {
  return (
    <div
      style={{
        background: "linear-gradient(to right, #f4f7f9, #eef1f5)",
        paddingTop: "60px",
        paddingBottom: "60px",
      }}
    >
      <div className="container">
        <h1 className="text-center mb-5 fw-bold">People Behind TradeX</h1>

        <div className="row align-items-center px-3">
          <div className="col-12 col-md-6 text-center mb-5 mb-md-0">
            <img
              src="media/images/Yaseen khan.png"
              alt="Yaseen Khan"
              style={{
                borderRadius: "50%",
                width: "300px",
                height: "300px",
                objectFit: "cover",
                boxShadow: "0 8px 16px rgba(0,0,0,0.15)",
                transition: "transform 0.3s ease",
              }}
              onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
            />
            <h4 className="mt-4 fw-semibold">Yaseen Khan</h4>
            <h6 className="text-muted">Founder & CEO</h6>
          </div>

          <div className="col-12 col-md-6">
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8" }}>
              <strong>Yaseen Khan</strong> is an MCA student and passionate full-stack developer who
              built TradeX to simplify stock trading for both beginners and experienced investors.
              Inspired by real-world challenges in finance and tech, he designed this app with
              transparency, speed, and user experience at its core.
            </p>
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8" }}>
              A strong believer in the power of **data-driven decisions**, Yaseen used the **MERN stack**
              to build TradeX with performance and scalability in mind.
            </p>
            <p style={{ fontSize: "1.1rem", lineHeight: "1.8" }}>
              When not building tech, you’ll find him exploring the latest in web development or
              enjoying strategy games to stay sharp.
            </p>
            <p style={{ fontSize: "1.1rem" }}>
              🔗 Connect:{" "}
              <a href="#" className="text-decoration-none">Homepage</a> /{" "}
              <a href="#" className="text-decoration-none">TradingQnA</a> /{" "}
              <a href="#" className="text-decoration-none">Twitter</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Team;
