import { useEffect, useRef, useState } from "react";
import {
  FaMapMarkerAlt,
  FaStar,
  FaTruck,
  FaHeadset,
  FaUsers,
  FaPizzaSlice,
  FaHamburger,
  FaLeaf,
  FaShieldAlt,
  FaClock,
  FaCreditCard,
  FaPhoneAlt,
  FaEnvelope,
  FaLocationArrow,
  FaTelegramPlane,
  FaBolt,
} from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "./About.css";

/* ============================================================
   Umumiy hook — bo'lim ko'rinishga kirganda true qaytaradi
   (har bir section o'z holicha animatsiya qiladi)
============================================================ */
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

/* ============================================================
   MA'LUMOTLAR — hammasini shu yerdan tahrirlaysiz
============================================================ */
const STATS = [
  { id: "location", icon: FaMapMarkerAlt, value: "Toshkent", suffix: "", label: "Yetkazib berish hududi", isNumber: false },
  { id: "rating", icon: FaStar, value: 4.9, suffix: "/5", label: "Mijozlar reytingi", isNumber: true, decimals: 1 },
  { id: "delivery", icon: FaTruck, value: 30, suffix: " daq", label: "O'rtacha yetkazib berish", isNumber: true },
  { id: "customers", icon: FaUsers, value: 12000, suffix: "+", label: "Baxtli mijozlar", isNumber: true },
  { id: "support", icon: FaHeadset, value: "24/7", suffix: "", label: "Qo'llab-quvvatlash", isNumber: false },
];

const FEATURES = [
  { icon: FaLeaf, title: "Faqat yangi mahsulot", desc: "Har kuni yangilanadigan ombordan, saqlanmagan tayyor taom yo'q." },
  { icon: FaTruck, title: "Tezkor yetkazish", desc: "Shahar bo'ylab o'rtacha 30 daqiqada, issiqligicha yetkazamiz." },
  { icon: FaShieldAlt, title: "Sifat kafolati", desc: "Yoqmasa — bepul almashtiramiz yoki mablag'ingizni qaytaramiz." },
  { icon: FaClock, title: "24/7 qabul", desc: "Buyurtmani istalgan vaqt, tunu-kun qabul qilamiz." },
  { icon: FaCreditCard, title: "Qulay to'lov", desc: "Naqd, karta yoki click/payme orqali — o'zingiz tanlaysiz." },
  { icon: FaHeadset, title: "Doimiy aloqa", desc: "Savol tug'ilsa, operator bilan 1 daqiqada bog'lanasiz." },
];

// Telegram bot havolasi — o'zingizning bot username'ingizga almashtiring
const BOT_LINK = "https://t.me/Fulan77_bot";

const BOT_PERKS = [
  "Saytga kirmasdan, to'g'ridan-to'g'ri Telegramdan buyurtma",
  "Buyurtma holati haqida avtomatik xabarnoma",
  "Oldingi buyurtmalar tarixi bir joyda",
  "Tezkor qayta buyurtma — bir tugma bilan",
];

const TESTIMONIALS = [
  { name: "Diyorbek A.", rating: 5, text: "Buyurtma bergan har safar issiqligida, aytilgan vaqtda yetib keladi. Sifatidan juda mamnunman." },
  { name: "Madina S.", rating: 5, text: "Ilova qulay, to'lov tez, kuryerlar juda odobli. Do'stlarimga ham tavsiya qildim." },
  { name: "Jasur K.", rating: 4, text: "Narxlar mos, taomlar mazali. Faqat ba'zan tibbiy soatlarda biroz navbat bo'ladi." },
  { name: "Shahnoza R.", rating: 5, text: "Ofisga har kuni shu yerdan buyurtma beramiz — hech qachon aldanmaganmiz." },
];

/* ============================================================
   Kichik komponentlar
============================================================ */
function StatCard({ stat, isVisible, delay }) {
  const [count, setCount] = useState(0);
  const Icon = stat.icon;

  useEffect(() => {
    if (!isVisible || !stat.isNumber) return;
    const duration = 1400;
    const start = performance.now();
    const target = stat.value;
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isVisible, stat.isNumber, stat.value]);

  const displayValue = stat.isNumber
    ? stat.decimals
      ? count.toFixed(stat.decimals)
      : Math.round(count).toLocaleString("en-US")
    : stat.value;

  return (
    <div className={`info-card ${isVisible ? "info-card--visible" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      <div className="info-card__icon-wrap">
        <Icon className="info-card__icon" />
      </div>
      <div className="info-card__value">
        {displayValue}
        <span className="info-card__suffix">{stat.suffix}</span>
      </div>
      <div className="info-card__label">{stat.label}</div>
    </div>
  );
}

function FeatureCard({ feature, isVisible, delay }) {
  const Icon = feature.icon;
  return (
    <div className={`feature-card ${isVisible ? "feature-card--visible" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      <div className="feature-card__icon-wrap">
        <Icon className="feature-card__icon" />
      </div>
      <h3 className="feature-card__title">{feature.title}</h3>
      <p className="feature-card__desc">{feature.desc}</p>
    </div>
  );
}

function Stars({ count }) {
  return (
    <div className="testimonial-card__stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <FaStar key={i} className={i < count ? "star star--filled" : "star"} />
      ))}
    </div>
  );
}

/* ============================================================
   ASOSIY KOMPONENT
============================================================ */
export default function About() {
  const [heroRef, heroVisible] = useInView(0.1);
  const [storyRef, storyVisible] = useInView(0.2);
  const [statsRef, statsVisible] = useInView(0.25);
  const [featuresRef, featuresVisible] = useInView(0.15);
  const [locationRef, locationVisible] = useInView(0.15);
  const [ctaRef, ctaVisible] = useInView(0.3);

  return (
    <div className="about-page">
      {/* ================= HERO ================= */}
      <section className={`about-hero ${heroVisible ? "is-visible" : ""}`} ref={heroRef}>
        <div className="about-hero__glow" />
        <div className="about-hero__content">
          <span className="about-hero__eyebrow">Biz haqimizda</span>
          <h1 className="about-hero__title">
            Mazali taomlarni <span className="text-accent">tezkor</span> va
            <br />ishonchli yetkazamiz
          </h1>
          <p className="about-hero__subtitle">
            2019-yildan buyon Toshkent bo'ylab minglab mijozlarga sifatli
            taom va telefon aksessuarlarini yetkazib beramiz. Har bir
            buyurtma biz uchun mas'uliyat.
          </p>
          <div className="about-hero__badges">
            <span className="about-hero__badge"><FaPizzaSlice /> Fast food</span>
            <span className="about-hero__badge"><FaHamburger /> Burgerlar</span>
            <span className="about-hero__badge"><FaTruck /> Yetkazib berish</span>
          </div>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section className={`about-story ${storyVisible ? "is-visible" : ""}`} ref={storyRef}>
        <div className="about-story__text">
          <span className="section-eyebrow">Bizning yo'limiz</span>
          <h2 className="section-title">Kichik oshxonadan <span className="text-accent">1-o'rin</span>gacha</h2>
          <p className="about-story__paragraph">
            Bir nechta kuryer va bitta kichik oshxonadan boshlangan bizning
            yo'limiz, bugungi kunda shaharning eng ishonchli yetkazib
            berish xizmatlaridan biriga aylandi.
          </p>
          <p className="about-story__paragraph">
            Maqsadimiz oddiy — har bir mijoz taomni issiqligicha, o'z
            vaqtida va kutgan sifatda olishi kerak. Shu tamoyil bizni
            har kuni yaxshilanishga undaydi.
          </p>
        </div>
        <div className="about-story__visual">
          <div className="about-story__circle about-story__circle--1" />
          <div className="about-story__circle about-story__circle--2" />
          <FaPizzaSlice className="about-story__floating-icon about-story__floating-icon--1" />
          <FaHamburger className="about-story__floating-icon about-story__floating-icon--2" />
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="about-stats" ref={statsRef}>
        <div className="about-stats__glow" />
        <div className="info-section__header">
          <span className="section-eyebrow">Nega aynan biz</span>
          <h2 className="section-title">Raqamlar <span className="text-accent">o'zi gapiradi</span></h2>
        </div>
        <div className="info-section__grid">
          {STATS.map((stat, index) => (
            <StatCard key={stat.id} stat={stat} isVisible={statsVisible} delay={index * 120} />
          ))}
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="about-features" ref={featuresRef}>
        <div className="info-section__header">
          <span className="section-eyebrow">Xizmatlarimiz</span>
          <h2 className="section-title">Sizga <span className="text-accent">qulaylik</span> yaratamiz</h2>
        </div>
        <div className="about-features__grid">
          {FEATURES.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} isVisible={featuresVisible} delay={index * 100} />
          ))}
        </div>
      </section>

      {/* ================= TELEGRAM BOT ================= */}
      <section className="about-bot">
        <div className="about-bot__card">
          <div className="about-bot__glow" />

          <div className="about-bot__icon-wrap">
            <FaTelegramPlane className="about-bot__icon" />
          </div>

          <div className="about-bot__content">
            <span className="section-eyebrow">Yana ham qulayroq</span>
            <h2 className="section-title">
              Telegram <span className="text-accent">bot</span> orqali ham
              buyurtma bering
            </h2>
            <p className="about-bot__desc">
              Saytga kirish shart emas — botni oching, menyudan tanlang va
              bir necha soniyada buyurtma tayyor. Barcha statusni bot
              o'zi xabar qilib turadi.
            </p>

            <ul className="about-bot__perks">
              {BOT_PERKS.map((perk) => (
                <li key={perk} className="about-bot__perk">
                  <FaBolt className="about-bot__perk-icon" />
                  {perk}
                </li>
              ))}
            </ul>

            <a
              className="about-bot__button"
              href={BOT_LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaTelegramPlane /> Botni ochish
            </a>
          </div>
        </div>
      </section>

      {/* ================= LOCATION ================= */}
      <section className={`about-location ${locationVisible ? "is-visible" : ""}`} ref={locationRef}>
        <div className="about-location__info">
          <span className="section-eyebrow">Bizni toping</span>
          <h2 className="section-title">Manzil va <span className="text-accent">aloqa</span></h2>

          <div className="about-location__row">
            <FaMapMarkerAlt className="about-location__row-icon" />
            <div>
              <div className="about-location__row-title">Manzil</div>
              <div className="about-location__row-text">Toshkent shahri, Chilonzor tumani</div>
            </div>
          </div>

          <div className="about-location__row">
            <FaClock className="about-location__row-icon" />
            <div>
              <div className="about-location__row-title">Ish vaqti</div>
              <div className="about-location__row-text">Har kuni, 09:00 – 23:00</div>
            </div>
          </div>

          <div className="about-location__row">
            <FaPhoneAlt className="about-location__row-icon" />
            <div>
              <div className="about-location__row-title">Telefon</div>
              <div className="about-location__row-text">+998 90 123 45 67</div>
            </div>
          </div>

          <div className="about-location__row">
            <FaEnvelope className="about-location__row-icon" />
            <div>
              <div className="about-location__row-title">Email</div>
              <div className="about-location__row-text">info@sizningshop.uz</div>
            </div>
          </div>

          <a
            className="about-location__cta"
            href="https://www.google.com/maps/search/?api=1&query=Tashkent"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLocationArrow /> Yo'nalishni ochish
          </a>
        </div>

        <div className="about-location__map">
          <iframe
            title="Do'kon manzili"
            src="https://www.google.com/maps?q=Tashkent&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="about-testimonials">
        <div className="info-section__header">
          <span className="section-eyebrow">Mijozlar fikri</span>
          <h2 className="section-title">Ular bizga <span className="text-accent">ishonishadi</span></h2>
        </div>

        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={24}
          slidesPerView={1}
          pagination={{ clickable: true }}
          autoplay={{ delay: 4000, disableOnInteraction: false }}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="about-testimonials__swiper"
        >
          {TESTIMONIALS.map((t) => (
            <SwiperSlide key={t.name}>
              <div className="testimonial-card">
                <Stars count={t.rating} />
                <p className="testimonial-card__text">"{t.text}"</p>
                <div className="testimonial-card__name">{t.name}</div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* ================= CTA ================= */}
      <section className={`about-cta ${ctaVisible ? "is-visible" : ""}`} ref={ctaRef}>
        <h2 className="about-cta__title">Hoziroq buyurtma berishga tayyormisiz?</h2>
        <p className="about-cta__subtitle">30 daqiqada eshigingizga yetkazamiz.</p>
        <a href="/" className="about-cta__button">Buyurtma berish</a>
      </section>
    </div>
  );
}