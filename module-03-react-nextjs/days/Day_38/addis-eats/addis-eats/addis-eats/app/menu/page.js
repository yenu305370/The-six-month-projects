import FilterShell from "./FilterShell";
import DishCardAction from "./DishCardAction";

// Direct server-side data fetching (or DB call)
async function getDishes() {
  // Simulating an asynchronous database/API read on the server
  return [
    {
      id: "1",
      name: "Doro Wat",
      category: "Traditional Stews",
      price: 350,
      description: "Spicy chicken stew slow-cooked with berbere and served with boiled egg.",
    },
    {
      id: "2",
      name: "Shiro Tegabino",
      category: "Vegetarian",
      price: 180,
      description: "Creamy roasted chickpea stew simmered and served bubbly in a clay pot.",
    },
    {
      id: "3",
      name: "Tibs",
      category: "Grilled Meat",
      price: 300,
      description: "Tender beef slices stir-fried with rosemary, onions, and green peppers.",
    },
    {
      id: "4",
      name: "Misir Wat",
      category: "Vegetarian",
      price: 150,
      description: "Red split lentils simmered in seasoned berbere sauce.",
    },
  ];
}

export default async function MenuPage() {
  const dishes = await getDishes();

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Addis Eats Menu</h1>
        <p className="text-gray-600 mt-1">Freshly prepared traditional dishes delivered to you.</p>
      </header>

      {/* FilterShell is a client boundary that receives server-rendered dish cards via children */}
      <FilterShell>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dishes.map((dish) => (
            <article
              key={dish.id}
              className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start">
                  <h2 className="font-semibold text-gray-900 text-lg">{dish.name}</h2>
                  <span className="font-bold text-emerald-600 ml-2">{dish.price} ETB</span>
                </div>
                <span className="inline-block text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-1">
                  {dish.category}
                </span>
                <p className="text-sm text-gray-600 mt-2">{dish.description}</p>
              </div>

              {/* Only the interactive button carries the "use client" directive */}
              <DishCardAction dish={dish} />
            </article>
          ))}
        </div>
      </FilterShell>
    </main>
  );
}