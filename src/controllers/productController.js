// Mock product data
const products = [
  { id: 1, name: 'Laptop', price: 999.99, description: 'High-performance laptop' },
  { id: 2, name: 'Smartphone', price: 699.99, description: 'Latest smartphone model' },
  { id: 3, name: 'Headphones', price: 149.99, description: 'Wireless noise-canceling' },
  { id: 4, name: 'Keyboard', price: 89.99, description: 'Mechanical gaming keyboard' },
  { id: 5, name: 'Monitor', price: 349.99, description: '27-inch 4K display' }
];

const getAllProducts = (req, res) => {
  res.json({ success: true, data: products });
};

const getProductById = (req, res) => {
  const { id } = req.params;
  const product = products.find(p => p.id === parseInt(id));
  
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  
  res.json({ success: true, data: product });
};

module.exports = { getAllProducts, getProductById, products };
