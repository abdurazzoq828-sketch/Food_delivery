import React from 'react';

const Basket = ({ basket, setBasket }) => {

  // Savatdan o'chirish funksiyasi
  const removeFromBasket = (id) => {
    const updatedBasket = basket.filter(item => String(item.id) !== String(id));
    setBasket(updatedBasket);
    localStorage.setItem("basket", JSON.stringify(updatedBasket));
  };

  // Savat ichidagi har bir element soni va narxining umumiy summasi
  const totalPrice = basket.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);

  return (
    <div style={{ padding: '40px 20px', minHeight: '60vh', maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>🛒 Sizning Savatingiz</h2>
      
      {basket.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>Savatingiz hozircha bo'sh.</p>
          <br />
          <a href="/" style={{ color: '#ffa500', textDecoration: 'none', fontWeight: 'bold', border: '1px solid #ffa500', padding: '10px 20px', borderRadius: '5px' }}>
            Mahsulotlar sotib olish
          </a>
        </div>
      ) : (
        <div>
          <div className="basket-items-list">
            {basket.map((item) => (
              <div 
                key={item.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '15px', 
                  borderBottom: '1px solid #ddd',
                  background: '#fff',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
              >
                <img src={item.image} alt={item.name} width="70" style={{ borderRadius: '5px', objectFit: 'cover' }} />
                
                <div style={{ flex: 1, marginLeft: '20px' }}>
                  <h3 style={{ margin: '0 0 5px 0' }}>{item.name}</h3>
                  <p style={{ margin: 0, color: '#666' }}>Dona narxi: ${item.price}</p>
                </div>

                <div style={{ marginRight: '30px', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>Soni: {item.quantity} ta</p>
                  <p style={{ margin: 0, color: 'green', fontSize: '14px', fontWeight: 'bold' }}>Jami: ${item.price * item.quantity}</p>
                </div>

                <button 
                  onClick={() => removeFromBasket(item.id)}
                  style={{ 
                    background: '#ff4d4d', 
                    color: 'white', 
                    border: 'none', 
                    padding: '8px 12px', 
                    borderRadius: '5px', 
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  O'chirish ❌
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '30px', textAlign: 'right', padding: '20px', background: '#f9f9f9', borderRadius: '8px', border: '1px solid #eee' }}>
            <h3 style={{ margin: '0 0 15px 0' }}>Umumiy To'lov Summasi: <span style={{ color: 'green', fontSize: '24px' }}>${totalPrice}</span></h3>
            <button style={{ padding: '12px 25px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
              Buyurtmani Tasdiqlash 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Basket;