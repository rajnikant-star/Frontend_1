import React from 'react';
import './App.css';

function ProductCard({ image, title, description }) {
  return (
    <div className="product-card">
      <div className="image-container">
        <img src={image} alt={title} />
      </div>
      <h2 className="product-title">{title}</h2>
      <p className="product-description">{description}</p>
    </div>
  );
}

export default function App() {
  const products = [
    {
      id: 1,
      title: 'Headphones',
      description: 'High-quality wireless headphones with clear sound.',
      image: 'https://images.unsplash.com/photo-1786226462494-365670d5af37?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    },
    {
      id: 2,
      title: 'Smart Watch',
      description: 'A stylish smartwatch with fitness tracking features.',
      image: 'https://images.unsplash.com/photo-1461141346587-763ab02bced9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    },
    {
      id: 3,
      title: 'Camera',
      description: 'Capture beautiful moments with this digital camera.',
      image: 'https://images.unsplash.com/photo-1616088886430-ccd86fef0713?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    },
  ];

  return (
    <section className="products-section">
      <h1 className="section-heading">Our Products</h1>
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            image={product.image}
            title={product.title}
            description={product.description}
          />
        ))}
      </div>
    </section>
  );
}