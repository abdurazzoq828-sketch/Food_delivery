import { 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaIdBadge, 
  FaFacebook, 
  FaInstagram, 
  FaTwitter, 
  FaYoutube,
  FaStar,
  FaFire,
  FaShoppingBag
} from "react-icons/fa";
import { lazy, Suspense, useEffect, useState } from "react";
import "./App.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

// Sahifa refresh bo'lmasligi uchun Router elementlari
import { Route, Routes, Link } from "react-router-dom";
import Admin from "./components/Admin";
import axios from "axios";

// Render va cheksiz yuklanishni oldini uchun to'g'ridan-to'g'ri import
import BasketComponent from './components/basket';

// ===== SKELETON KOMPONENTLARI =====
const SkeletonCard = () => (
  <div className="card skeleton-card">
    <div className="skeleton skeleton-img"></div>
    <div className="skeleton skeleton-text short"></div>
    <div className="skeleton skeleton-text tiny"></div>
    <div className="skeleton skeleton-text tiny"></div>
    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
      <div className="skeleton skeleton-btn"></div>
      <div className="skeleton skeleton-icon"></div>
    </div>
  </div>
);

const SkeletonSlider = () => (
  <div className="skeleton skeleton-slider"></div>
);

const SkeletonCategory = () => (
  <div className="category">
    <div className="skeleton skeleton-text medium" style={{ marginBottom: '15px' }}></div>
    <div className="grid">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  </div>
);

function App() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [sort, setSort] = useState("");
  const [showSort, setShowSort] = useState(false);
  const [openCard, setOpenCard] = useState(null); 
  const [quantity, setQuantity] = useState(1); 
  const [registered, setRegistered] = useState({});
  const [modal1, setModal1] = useState(false);
  const [modal2, setModal2] = useState(false);
  const [profile, setProfile] = useState('');
  const [btn, setBtn] = useState('3oy'); 
  const [card, setCard] = useState('');
  const [loading, setLoading] = useState(true);
  const [status1, SetStatus1] = useState('');
  const [orders, setOrders] = useState([]);
  const [likedIds, setLikedIds] = useState(() => {
    const saved = localStorage.getItem("likedIds");
    return saved ? JSON.parse(saved) : [];
  });

  // 🔥 YANGI: Buy tugmasi bosilganda delivery car animatsiyasi uchun holat
  const [buying, setBuying] = useState(false);

  // Avatarlar ro'yxati
  const avatars = [
    { id: 1, img: "https://img.magnific.com/premium-vector/man-avatar-profile-picture-isolated-background-avatar-profile-picture-man_1293239-4841.jpg?semt=ais_hybrid&w=740&q=80" },
    { id: 2, img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIrTflQaxF9xb_N4aYgr2ThE2jA4GCdedbpA&s" },
    { id: 3, img: "https://avatars.mds.yandex.net/i?id=d95dfc72caa3fe50ee639d290da7ebcc5b4181cd-6216779-images-thumbs&n=13" },
    { id: 4, img: "https://as1.ftcdn.net/jpg/01/16/24/44/1000_F_116244459_pywR1e0T3H7FPk3LTMjG6jsL3UchDpht.jpg" },
    { id: 5, img: "https://static.vecteezy.com/system/resources/previews/066/381/976/non_2x/default-avatar-social-media-display-picture-icon-isolated-illustration-vector.jpg" },
    { id: 6, img: "https://img.freepik.com/premium-vector/person-with-blue-shirt-that-says-name-person_1029948-7040.jpg?semt=ais_incoming" }
  ];

  // Standart foydalanuvchi avatarlari uchun fallback
  const defaultAvatar = avatars[4].img;

  // 🔥 Yangi avatar tanlash funksiyasi
  const handleSelectAvatar = (imgUrl) => {
    const updatedUser = { ...registered, avatar: imgUrl };
    setRegistered(updatedUser);
    localStorage.setItem("registered", JSON.stringify(updatedUser));
    setModal1(false); // Avatarni tanlagandan so'ng modalni yopish
  };

  // 🔥 YANGI: Orderlarni localStorage'dan yuklab olish
  useEffect(() => {
    const savedOrders = localStorage.getItem("orders");
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
  }, []);

  // 🔥 YANGI: To'lov tasdiqlanganda order yaratish (status bilan)
  const createOrder = (product, qty, total, paymentMethod) => {
    const newOrder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: qty,
      total: total,
      paymentMethod: paymentMethod,
      date: new Date().toLocaleString("uz-UZ"),
      status: "Yangi",
    };
    setOrders((prev) => {
      const updated = [...prev, newOrder];
      localStorage.setItem("orders", JSON.stringify(updated));
      return updated;
    });
  };

  const toggleHeart = (id) => {
    setLikedIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id];
      localStorage.setItem("likedIds", JSON.stringify(updated));
      return updated;
    });
  };
  
  const [basket, setBasket] = useState(() => {
    const savedBasket = localStorage.getItem("basket");
    return savedBasket ? JSON.parse(savedBasket) : [];
  });
  
  const [topNotice, setTopNotice] = useState(null); 

  // 🔥 SOTIB OLINGANDA SOTUV SONINI (salesCount) OSHIRISH FUNKSIYASI (API bilan sinxron)
  const incrementSalesCount = (productId, qty = 1) => {
    setData(prevData =>
      prevData.map(product => {
        if (product.id === productId) {
          const updatedSales = (product.salesCount || 0) + qty;
          const updatedProduct = { ...product, salesCount: updatedSales };
          
          // API-ni yangilash
          axios.put(`https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${productId}`, updatedProduct)
            .catch(err => console.log("Sotuv sonini yangilashda xato:", err));

          return updatedProduct;
        }
        return product;
      })
    );
  };

  const addToBasket = (productToAdd, orderQuantity = 1) => {
    const isExist = basket.find(item => String(item.id) === String(productToAdd.id));
    let updatedBasket;

    if (isExist) {
      updatedBasket = basket.map(item =>
        String(item.id) === String(productToAdd.id)
          ? { ...item, quantity: Number(item.quantity) + Number(orderQuantity) } 
          : item
      );
    } else {
      updatedBasket = [...basket, { ...productToAdd, quantity: Number(orderQuantity) }];
    }

    setBasket(updatedBasket);
    localStorage.setItem("basket", JSON.stringify(updatedBasket));

    // Savatga qo'shilganda ham sotuv sonini oshiramiz
    incrementSalesCount(productToAdd.id, Number(orderQuantity));

    setTopNotice({ type: "success", message: `✅ ${productToAdd.name} (x${orderQuantity}) savatga qo'shildi va reytingi oshdi!` });
    setTimeout(() => setTopNotice(null), 2000);
  };

  useEffect(() => {
    fetch("https://6979a1b7cc9c576a8e173761.mockapi.io/Products")
      .then(res => res.json())
      .then(res => setProfile(res))
      .catch(err => console.log(err));
  }, []);

  useEffect(() => {
    let item = localStorage.getItem("registered");
    if (item) {
      setRegistered(JSON.parse(item));
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch("https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone")
      .then((res) => res.json())
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = data
    .filter((item) =>
      item.name.toLowerCase().includes(activeSearch.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "za") return b.name.localeCompare(a.name);
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  const categories = [...new Set(filtered.map((i) => i.category))];

  const handleOpenModal = (item) => {
    setOpenCard(item);
    setQuantity(1); 
    setBtn('3oy');  
    setCard('');    
  };

  const currentPrice = openCard ? openCard.price * quantity : 0;
  
  const getInstallmentPayment = () => {
    if (!openCard) return 0;
    const months = btn === "3oy" ? 3 : btn === "6oy" ? 6 : btn === "9oy" ? 9 : 1;
    return (currentPrice / months).toFixed(2);
  };

  // 🔥 YANGILANDI: Buy bosilganda avval delivery car animatsiyasi ishlaydi,
  // animatsiya tugagach (900ms) confirm oynasi chiqadi
  const requestPayment = () => {
    if (!openCard) return;

    if (quantity > (openCard.count || 0)) {
      setTopNotice({ type: "error", message: `❌ Omborda faqat ${openCard.count || 0} ta "${openCard.name}" qoldi!` });
      setTimeout(() => setTopNotice(null), 2500);
      return;
    }

    if (buying) return; // qayta bosishni oldini olish

    setBuying(true);
    setTimeout(() => {
      setBuying(false);
      setTopNotice({
        type: "confirm",
        message: `"${openCard.name}" uchun $${currentPrice} to'lovni tasdiqlaysizmi?`,
      });
    }, 900);
  };

  const confirmPayment = () => {
    if (!openCard) return;
    const newCount = Math.max(0, (openCard.count || 0) - quantity);
    const updatedSales = (openCard.salesCount || 0) + quantity;

    setData((prev) =>
      prev.map((p) => (p.id === openCard.id ? { ...p, count: newCount, salesCount: updatedSales } : p))
    );

    fetch(`https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${openCard.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...openCard, count: newCount, salesCount: updatedSales }),
    }).catch(() => {});

    // 🔥 YANGI: order yaratish
    createOrder(openCard, quantity, currentPrice, `Bo'lib to'lash (${btn})`);

    setTopNotice({ type: "success", message: "✅ Buyurtmangiz muvaffaqiyatli qabul qilindi!" });
    setTimeout(() => setTopNotice(null), 2800);

    setOpenCard(null);
    setCard("");
    setQuantity(1);
  };

  const cancelPayment = () => setTopNotice(null);

  const About = lazy(()=> import('./components/About'));
  const Contact = lazy(()=> import('./components/Contact'));
  const SignIn = lazy(()=> import('./components/SignIn'));
  const Signup = lazy(()=> import('./components/Signup'));

  return (
    <div className="app">
      {topNotice && (
        <div className={`top-notice ${topNotice.type} animate-slide`}>
          <p>{topNotice.message}</p>
          {topNotice.type === "confirm" && (
            <div className="top-notice-actions">
              <button className="confirm-btn" onClick={confirmPayment}>Tasdiqlash ✅</button>
              <button className="cancel-btn" onClick={cancelPayment}>Bekor qilish ✖</button>
            </div>
          )}
        </div>
      )}

      <header className="header">
        <h1>🍔 Food App</h1>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <a href="#menu">Menu</a> 
          <Link to="#">Sale</Link>
          <Link to="#">Filials</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="auth">
          <Link to="/signin"><button>Sign In</button></Link>
          <Link to="/signup"><button className="signup">Sign Up</button></Link>
        </div>
        <div className="bell-div">
          <img className="bell" src="./bell.png" alt="" />
        </div>
        <div className="basketdiv">
          <Link to="/basket">
            <img className="basket" src="./basket.png" alt="Savat" />
          </Link>
          <p>{basket.reduce((total, item) => total + item.quantity, 0)}</p>
        </div>

        <h1 onClick={() => setModal2(!modal2)} className="user-name">{registered.name || "User"}</h1>
        
        {modal2 && (
          <div className="dropdown-modal animate-fade">
            {Object.entries(registered).map(([key, value]) => {
              if (key === "avatar") return null;
              return (
                <div className="modal-item" key={key}>
                  {key === "id" && <FaIdBadge />}
                  {key === "name" && <FaUser />}
                  {key === "email" && <FaEnvelope />}
                  {key === "password" && <FaLock />}
                  {!["id", "name", "email", "password"].includes(key) && <FaUser />}
                  <span><b>{key}:</b> {value}</span>
                </div>
              );
            })}
          </div>
        )}

        <img 
          onClick={() => setModal1(true)} 
          src={registered.avatar || defaultAvatar} 
          alt="User Profile" 
          className="avatars" 
          style={{ cursor: "pointer", borderRadius: "50%", objectFit: "cover" }}
        />
      </header>

      <Suspense fallback={<h1>loading.....</h1>}>
        <Routes>
          <Route
            path="/"
            element={
              <div>
                {loading ? (
                  <SkeletonSlider />
                ) : (
                  <Swiper
                    modules={[Autoplay, Pagination]}
                    autoplay={{ delay: 2000 }}
                    pagination={{ clickable: true }}
                    className="slider"
                  >
                    <SwiperSlide className="slide">
                      <img src="./burger.jpg" alt="" />
                      🔥 SALE 50%
                    </SwiperSlide>
                    <SwiperSlide className="slide">
                      <img src="./pizzas.jpg" alt="" />
                      🍕 HOT PIZZA
                    </SwiperSlide>
                    <SwiperSlide className="slide">
                      <img src="./drinks.jpg" alt="" />
                      🥤 FREE DRINK
                    </SwiperSlide>
                  </Swiper>
                )}

                <div className="controls">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button onClick={() => setActiveSearch(search)}>Search</button>

                  <div className="sort-box">
                    <button onClick={() => setShowSort(!showSort)}>Sort ⬇</button>
                    <div className={`dropdown ${showSort ? "show" : ""}`}>
                      <p onClick={() => { setSort("az"); setShowSort(false); }}>A-Z</p>
                      <p onClick={() => { setSort("za"); setShowSort(false); }}>Z-A</p>
                      <p onClick={() => { setSort("low"); setShowSort(false); }}>Price Low</p>
                      <p onClick={() => { setSort("high"); setShowSort(false); }}>Price High</p>
                    </div>
                  </div>
                </div>

                {loading ? (
                  <>
                    <SkeletonCategory />
                    <SkeletonCategory />
                  </>
                ) : (
                  categories.map((cat) => (
                    <div key={cat} className="category">
                      <h2>{cat}</h2>
                      <div className="grid">
                        {filtered
                          .filter((item) => item.category === cat)
                          .map((item) => {
                            // 🔥 DINAMIK REYTING VA PROGRESS BAR HISOBLASH
                            const sales = item.salesCount || 0;
                            const ratingScore = Math.floor(sales / 5);
                            const progressToNextPoint = (sales % 5) * 20; // foizda (0%, 20%, 40%...)

                            return (
                              <div id="menu" className="card" key={item.id} style={{ position: "relative" }}>
                                <div className="card-image-wrapper" style={{ position: "relative" }}>
                                  <img src={item.image} alt="" />
                                  {ratingScore >= 3 && (
                                    <span className="badge-trending" style={{
                                      position: "absolute",
                                      top: "10px",
                                      left: "10px",
                                      background: "#ff4d4d",
                                      color: "white",
                                      padding: "4px 8px",
                                      borderRadius: "15px",
                                      fontSize: "12px",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "4px"
                                    }}>
                                      <FaFire /> Trendda
                                    </span>
                                  )}
                                </div>
                                
                                <i
                                  className={likedIds.includes(item.id) ? "fa-solid fa-heart love" : "fa-regular fa-heart love"}
                                  onClick={() => toggleHeart(item.id)}
                                ></i>
                                <h3>{item.name}</h3>
                                <h4>${item.price}</h4>
                                <p className={`stock-info ${(item.count || 0) === 0 ? "out" : ""}`}>
                                  📦 {item.count || 0} ta qoldi
                                </p>

                                {/* 🔥 PROFESSIONAL REYTING TIZIMI (KARTADA) */}
                                <div className="rating-container" style={{ margin: "10px 0", fontSize: "13px" }}>
                                  <div className="stars-wrapper" style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                                    {[...Array(5)].map((_, index) => (
                                      <FaStar 
                                        key={index} 
                                        style={{ color: index < ratingScore ? "#ffc107" : "#e4e5e9" }} 
                                      />
                                    ))}
                                    <span className="rating-text" style={{ marginLeft: "5px", fontWeight: "bold" }}>({ratingScore} Ball)</span>
                                  </div>
                                  
                                  <div className="sales-info" style={{ marginTop: "5px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#666" }}>
                                      <span>Sotildi: <strong>{sales} ta</strong></span>
                                      <span>{5 - (sales % 5)} ta keyingi ballga!</span>
                                    </div>
                                    <div className="progress-track" title="Har 5 ta sotuvga +1 ball!" style={{
                                      background: "#e4e5e9",
                                      height: "6px",
                                      borderRadius: "10px",
                                      marginTop: "4px",
                                      overflow: "hidden"
                                    }}>
                                      <div 
                                        className="progress-bar" 
                                        style={{ 
                                          width: `${progressToNextPoint}%`,
                                          background: "#4caf50",
                                          height: "100%",
                                          transition: "width 0.3s ease"
                                        }}
                                      ></div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'center' }}>
                                  <button onClick={() => handleOpenModal(item)}>More Info</button>
                                  <img 
                                    src="./basket.png" 
                                    alt="Savatga qo'shish" 
                                    onClick={() => addToBasket(item, 1)}
                                    style={{ width: '35px', height: '35px', cursor: 'pointer', objectFit: 'contain' }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  ))
                )}

                {openCard && (
                  <div className="modal-overlay" onClick={() => setOpenCard(null)}>
                    <div className="modal-card animate-scale" onClick={(e) => e.stopPropagation()}>
                      
                      <div className="modal-left">
                        <img src={openCard.image} alt={openCard.name} />
                      </div>

                      <div className="modal-right">
                        <h2 className="title">{openCard.name}</h2>
                        <p className="desc">{openCard.description || "No description available."}</p>
                        <p className="stock-info modal-stock">📦 Omborda: {openCard.count || 0} ta</p>

                        {/* 🔥 MODAL ICHIDAGI REYTING */}
                        <div className="modal-rating" style={{ margin: "10px 0" }}>
                          <span style={{ fontSize: "14px", color: "#666" }}>Mahsulot reytingi:</span>
                          <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "5px" }}>
                            {[...Array(5)].map((_, index) => (
                              <FaStar 
                                key={index} 
                                style={{ color: index < Math.floor((openCard.salesCount || 0) / 5) ? "#ffc107" : "#e4e5e9", fontSize: "18px" }} 
                              />
                            ))}
                            <span style={{ fontWeight: "bold" }}>({Math.floor((openCard.salesCount || 0) / 5)} Ball)</span>
                          </div>
                        </div>

                        <div className="price-quantity-row">
                          <h3 className="price">Total: ${currentPrice}</h3>
                          <div className="plus">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                            <h2>{quantity}</h2>
                            <button onClick={() => setQuantity(quantity + 1)}>+</button>
                          </div>
                        </div>

                        <div className="installment-section">
                          <h4>Bo'lib to'lash rejasi:</h4>
                          <div className="plan-buttons">
                            <button className={btn === "3oy" ? "active-plan" : ""} onClick={() => setBtn("3oy")}>3 oy</button>
                            <button className={btn === "6oy" ? "active-plan" : ""} onClick={() => setBtn("6oy")}>6 oy</button>
                            <button className={btn === "9oy" ? "active-plan" : ""} onClick={() => setBtn("9oy")}>9 oy</button>
                          </div>

                          <div className="monthly">
                            <span>Har oy to‘lov: </span>
                            <b className="monthly-price">${getInstallmentPayment()} / oy</b>
                          </div>
                        </div>

                        <div className="cards">
                          <img className={card === 'uzcard' ? 'active-card' : ''} src="https://kdb.uz/storage/cards/October2021/hNE9Tjbf0qf181qpgGah.jpg" alt="Uzcard" onClick={() => setCard('uzcard')} /> 
                          <img className={card === 'humo' ? 'active-card' : ''} src="https://humocard.uz/upload/medialibrary/208/8x0p9hi3h9jww0flwdm92dayhn0flulj/humo-logo-more.png" alt="Humo" onClick={() => setCard('humo')}/>
                          <img className={card === 'visa' ? 'active-card' : ''} src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQD0imEW9QymU6xy6VPtzExAAf5Av6NUuHtVw&s" alt="Visa" onClick={() => setCard('visa')} />
                          <img className={card === 'cash' ? 'active-card' : ''} src="https://st.depositphotos.com/27344914/61204/v/450/depositphotos_612040212-stock-illustration-money-cash-icon-finance-symbol.jpg" alt="Cash" onClick={() => setCard('cash')} />
                        </div>

                        {card === 'uzcard' && (
                          <div className="cash animate-slide">
                            <input type="text" placeholder="Enter UzCard number" />
                            <input type="text" placeholder="Card holder name" />
                            <input type="text" placeholder="CVV" />
                             <button
                              className="pay-btn"
                              onClick={() => {
                                const newCount = Math.max(0, openCard.count - quantity);
                                const updatedSales = (openCard.salesCount || 0) + quantity;
                                axios.put(
                                  `https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${openCard.id}`,
                                  { ...openCard, count: newCount, salesCount: updatedSales }
                                ).catch(() => {});
                                setData((prev) =>
                                  prev.map((p) => (p.id === openCard.id ? { ...p, count: newCount, salesCount: updatedSales } : p))
                                );
                                createOrder(openCard, quantity, currentPrice, "UzCard");
                                setTopNotice({ type: "success", message: "✅ To'lov muvaffaqiyatli amalga oshirildi!" });
                                setTimeout(() => setTopNotice(null), 2500);
                                setOpenCard(null);
                              }}
                            >
                              Pay ${currentPrice}
                            </button>
                          </div>
                        )}
                        {card === 'humo' && (
                          <div className="cash animate-slide">
                            <input type="text" placeholder="Enter Humo number" />
                             <input type="text" placeholder="Card holder name" />
                            <input type="text" placeholder="CVV" />
                             <button
                              className="pay-btn"
                              onClick={() => {
                                const newCount = Math.max(0, openCard.count - quantity);
                                const updatedSales = (openCard.salesCount || 0) + quantity;
                                axios.put(
                                  `https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${openCard.id}`,
                                  { ...openCard, count: newCount, salesCount: updatedSales }
                                ).catch(() => {});
                                setData((prev) =>
                                  prev.map((p) => (p.id === openCard.id ? { ...p, count: newCount, salesCount: updatedSales } : p))
                                );
                                createOrder(openCard, quantity, currentPrice, "Humo");
                                setTopNotice({ type: "success", message: "✅ To'lov muvaffaqiyatli amalga oshirildi!" });
                                setTimeout(() => setTopNotice(null), 2500);
                                setOpenCard(null);
                              }}
                            >
                              Pay ${currentPrice}
                            </button>
                          </div>
                        )}
                        {card === 'visa' && (
                          <div className="cash animate-slide">
                            <input type="text" placeholder="Enter Visa number" />
                            <input type="text" placeholder="Card holder name" />
                            <input type="text" placeholder="CVV" />

                             <button
                              className="pay-btn"
                              onClick={() => {
                                const newCount = Math.max(0, openCard.count - quantity);
                                const updatedSales = (openCard.salesCount || 0) + quantity;
                                axios.put(
                                  `https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${openCard.id}`,
                                  { ...openCard, count: newCount, salesCount: updatedSales }
                                ).catch(() => {});
                                setData((prev) =>
                                  prev.map((p) => (p.id === openCard.id ? { ...p, count: newCount, salesCount: updatedSales } : p))
                                );
                                createOrder(openCard, quantity, currentPrice, "Visa");
                                setTopNotice({ type: "success", message: "✅ To'lov muvaffaqiyatli amalga oshirildi!" });
                                setTimeout(() => setTopNotice(null), 2500);
                                setOpenCard(null);
                              }}
                            >
                              Pay ${currentPrice}
                            </button>
                          </div>
                        )}
                        {card === 'cash' && (
                          <div className="cash animate-slide text-center">
                            <p>Naqd pulda to'lanadigan jami summa: <b>${currentPrice}</b></p>
                            <button
                              className="pay-btn"
                              onClick={() => {
                                const newCount = Math.max(0, openCard.count - quantity);
                                const updatedSales = (openCard.salesCount || 0) + quantity;
                                axios.put(
                                  `https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${openCard.id}`,
                                  { ...openCard, count: newCount, salesCount: updatedSales }
                                ).catch(() => {});
                                setData((prev) =>
                                  prev.map((p) => (p.id === openCard.id ? { ...p, count: newCount, salesCount: updatedSales } : p))
                                );
                                createOrder(openCard, quantity, currentPrice, "Naqd pul");
                                setTopNotice({ type: "success", message: "✅ Buyurtma qabul qilindi!" });
                                setTimeout(() => setTopNotice(null), 2500);
                                setOpenCard(null);
                              }}
                            >
                               Confirm Order
                            </button>
                          </div>
                        )}

                        {/* 🔥 YANGILANDI: BUY TUGMASI — bosilganda ichida delivery.png chapdan o'ngga o'tadi */}
                        <button
                          className={`buy-btn ${buying ? "buy-btn-loading" : ""}`}
                          onClick={requestPayment}
                          disabled={buying}
                        >
                          <span className="buy-btn-text">
                            {buying ? "Yuborilmoqda..." : "Buy"}
                          </span>
                          {buying && (
                            <img
                              src="./delivery.png"
                              alt="delivery car"
                              className="buy-btn-car"
                            />
                          )}
                        </button>

                        <button className="close-btn" onClick={() => setOpenCard(null)}>Close</button>
                        
                        <img 
                          className="basket" 
                          src="./basket.png" 
                          alt="Add to basket" 
                          onClick={() => {
                            addToBasket(openCard, quantity);
                            setOpenCard(null); 
                          }}
                          style={{ cursor: 'pointer' }}
                        />
                      </div>

                    </div>
                  </div>
                )}
                
              </div>
            }
          />
          <Route path="/signup" element={<Signup />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/basket" element={<BasketComponent basket={basket} setBasket={setBasket} />} />
        </Routes>
      </Suspense>

      {/* Avatar tanlash uchun yaxshilangan modal oynasi */}
      {modal1 && (
        <div className="boxmodal" onClick={() => setModal1(false)}>
          <div className="modal animate-scale" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ textAlign: "center", marginBottom: "15px" }}>Profil rasmini tanlang</h3>
            <div className="avatars-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "15px" }}>
              {avatars.map((item) => (
                <img 
                  src={item.img} 
                  alt={`Avatar ${item.id}`} 
                  className={`avatars ${registered.avatar === item.img ? "selected-avatar" : ""}`} 
                  key={item.id} 
                  onClick={() => handleSelectAvatar(item.img)}
                  style={{ 
                    cursor: "pointer", 
                    width: "80px", 
                    height: "80px", 
                    borderRadius: "50%", 
                    objectFit: "cover",
                    border: registered.avatar === item.img ? "3px solid #ff4d4d" : "2px solid transparent",
                    transition: "all 0.2s ease"
                  }}
                />
              ))}
            </div>
          
            <button className="avatar-button" onClick={() => setModal1(false)} style={{ display: "block", margin: "0 auto" }}>Close</button>
          </div>
        </div>
      )}

      {/* 🔥 YANGI: FOOTER TEPASIDAGI DELIVERY BANNERI */}
      <section className="delivery-banner">
        <div className="delivery-banner-content">
          <div className="delivery-text">
            <h2>🚗 Tez va Ishonchli Yetkazib Berish</h2>
            <p>Buyurtmangiz eng qisqa vaqt ichida to'g'ridan-to'g'ri eshigingizga yetkaziladi!</p>
          </div>
          <div className="delivery-car-wrapper">
            <img src="./delivery.png" alt="Delivery Car" className="delivery-car-img" />
            <div className="delivery-road"></div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <h2>Food App</h2>
        <div className="socials">
          <a href="https://facebook.com"><FaFacebook /></a>
          <a href="https://instagram.com"><FaInstagram /></a>
          <a href="https://twitter.com"><FaTwitter /></a>
          <a href="https://youtube.com"><FaYoutube /></a>
        </div>
      </footer>
    </div>
  );
}

export default App;