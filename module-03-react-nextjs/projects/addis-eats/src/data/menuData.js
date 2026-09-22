import sheklaTibsImage from '../assets/image/sheklaTibs.avif';
import specialBeyaynetuImage from '../assets/image/SpecialBeyaynetu.jpg';
import specialDoroWatImage from '../assets/image/SpecialDoroWat.jpg';
import tegabinoShiroImage from '../assets/image/TegabinoShiro.jpg';

export const MENU_ITEMS = [
  {
    id: '1',
    name: 'Special Doro Wot',
    category: 'Traditional',
    price: 450,
    description: 'Slow-cooked chicken simmered in rich berbere sauce with boiled egg and fresh injera.',
    image: specialDoroWatImage
  },
  {
    id: '2',
    name: 'Siga Tibs',
    category: 'Meat',
    price: 380,
    description: 'Tender beef cubes sautéed with rosemary, onions, garlic, and fresh green chili peppers.',
    image: sheklaTibsImage
  },
  {
    id: '3',
    name: 'Beyaynetu (Fasting Combo)',
    category: 'Vegetarian',
    price: 250,
    description: 'Platter of spicy lentils, collard greens, yellow split peas, and cabbage served on injera.',
    image: specialBeyaynetuImage
  },
  {
    id: '4',
    name: 'Kitfo Special',
    category: 'Meat',
    price: 420,
    description: 'Minced lean beef seasoned with niter kibbeh and mitmita, served with ayib and gomen.',
    image: sheklaTibsImage
  },
  {
    id: '5',
    name: 'Shiro Tegabino',
    category: 'Vegetarian',
    price: 200,
    description: 'Simmered ground chickpeas cooked in a traditional clay pot with garlic and Ethiopian spices.',
    image: tegabinoShiroImage
  }
];

export const CATEGORIES = ['All', 'Traditional', 'Meat', 'Vegetarian'];
