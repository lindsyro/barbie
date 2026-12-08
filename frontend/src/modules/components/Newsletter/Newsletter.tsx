// import React from "react";
// import './newsletter.css';

// export function Newsletter() {
//   return (
//     <div className="footer__newsletter">
//       <div className="footer__container">
//         <div className="footer__newsletter-content">
//           <div className="footer__newsletter-info">
//             <h3 className="footer__newsletter-title">
//               Узнавайте первыми о новых выкройках
//             </h3>
//             <p className="footer__newsletter-desc">
//               Подпишитесь на закрытые промокоды, бесплатные мастер-классы и
//               релизы новых коллекций для кукол.
//             </p>
//           </div>
//           <div className="footer__newsletter-form-wrapper">
//             {isSubscribed ? (
//               <div className="footer__newsletter-success">
//                 ✓ Спасибо! Мы отправили вам промокод на скидку 10% на первый
//                 заказ.
//               </div>
//             ) : (
//               <form
//                 onSubmit={handleSubscribeSubmit}
//                 className="footer__newsletter-form"
//               >
//                 <input
//                   type="email"
//                   required
//                   placeholder="Введите ваш e-mail"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="footer__newsletter-input"
//                 />
//                 <button type="submit" className="footer__newsletter-btn">
//                   Подписаться
//                 </button>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
