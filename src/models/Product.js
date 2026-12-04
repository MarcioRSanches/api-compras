class Product {
  constructor({ id, name, description = '', price, stock }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price; // em reais (BRL), 2 casas decimais
    this.stock = stock;
  }

  hasStock(quantity) {
    return this.stock >= quantity;
  }

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      price: this.price,
      stock: this.stock,
    };
  }
}

module.exports = Product;
