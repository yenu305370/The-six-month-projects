export default function DishCard({ dish }) {
  const { name, price, category, description } = dish;

  return (
    <article className="dish-card">
      <div className="card-top">
        <span className="dish-category">{category}</span>
        <span className="dish-price">{price} ETB</span>
      </div>
      <h3 className="dish-name">{name}</h3>
      <p className="dish-description">{description}</p>
    </article>
  );
}