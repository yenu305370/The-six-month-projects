import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getSession } from '@/lib/session';
// import { db } from '@/lib/db'; // Replace with your database connection or ORM (Prisma/Drizzle/SQL)

const menuStorePath = join(process.cwd(), 'data', 'menu-items.json');
const menuUploadDirectory = join(process.cwd(), 'public', 'uploads', 'menu');
const menuCategoryValues = new Set(['traditional', 'fasting', 'starter', 'drink', 'dessert', 'combo']);
const maximumImageSize = 5 * 1024 * 1024;

async function readStoredMenu() {
  try {
    const storedItems = JSON.parse(await readFile(menuStorePath, 'utf8'));
    return Array.isArray(storedItems) ? storedItems : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function matchesImageSignature(fileType, buffer) {
  if (fileType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (fileType === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (fileType === 'image/webp') return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

// GET /api/menu or /api/menu?category=mains
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    // Replace with your DB query:
    // const items = category 
    //   ? await db.query('SELECT * FROM menu_items WHERE category = $1 AND is_available = true', [category])
    //   : await db.query('SELECT * FROM menu_items WHERE is_available = true');

    const fullMenu = [
      // Traditional mains
      { id: '1', name: 'Doro Wat', category: 'traditional', price: 450, isAvailable: true, description: 'Spicy chicken stew with injera and egg.' },
      { id: '2', name: 'Special Tibs', category: 'traditional', price: 500, isAvailable: true, description: 'Tender beef cubes sautéed with onions and peppers.' },
      { id: '3', name: 'Kitfo', category: 'traditional', price: 520, isAvailable: true, description: 'Finely minced raw beef seasoned with mitmita and served with ayib.' },
      { id: '4', name: 'Fish Tibs', category: 'traditional', price: 480, isAvailable: true, description: 'Pan-fried fish with aromatic Ethiopian spices.' },
      { id: '5', name: 'Gored Gored', category: 'traditional', price: 490, isAvailable: true, description: 'Lean raw beef cubes seasoned with mitmita and served with injera.' },

      // Fasting and vegetarian
      { id: '6', name: 'Veggie Combo (Beyaynetu)', category: 'fasting', price: 350, isAvailable: true, description: 'A vibrant platter of lentils, vegetables, and greens.' },
      { id: '7', name: 'Shiro Wot', category: 'fasting', price: 320, isAvailable: true, description: 'Pure chickpea stew served with fresh injera.' },
      { id: '8', name: 'Misir Wot', category: 'fasting', price: 300, isAvailable: true, description: 'Red lentil stew simmered with garlic and berbere.' },
      { id: '9', name: 'Atikilit', category: 'fasting', price: 340, isAvailable: true, description: 'Mixed vegetables in a rich and savory sauce.' },

      // Starters and sides
      { id: '10', name: 'Fresh Salad', category: 'fasting', price: 120, isAvailable: true, description: 'Garden greens with tomato, onion, and cucumber.' },
      { id: '11', name: 'Ethiopian Lentil Soup', category: 'fasting', price: 180, isAvailable: true, description: 'Warm Ethiopian-style lentil stew seasoned with berbere, served with injera.' },
      { id: '12', name: 'Injera Basket', category: 'traditional', price: 80, isAvailable: true, description: 'Freshly baked injera served warm.' },
      { id: '13', name: 'Avocado Sandwich', category: 'starter', price: 180, isAvailable: true, description: 'Toast with avocado, tomato, and herbs.' },

      // Drinks
      { id: '14', name: 'Ethiopian Coffee', category: 'drink', price: 90, isAvailable: true, description: 'Traditional aromatic coffee ceremony cup.' },
      { id: '15', name: 'Fresh Mango Juice', category: 'drink', price: 110, isAvailable: true, description: 'Cold and naturally sweet mango juice.' },
      { id: '16', name: 'Orange Juice', category: 'drink', price: 100, isAvailable: true, description: 'Freshly squeezed orange juice.' },
      { id: '17', name: 'Soda', category: 'drink', price: 60, isAvailable: true, description: 'Coca-Cola, Sprite, and Fanta selection.' },

      // Desserts
      { id: '18', name: 'Baklava', category: 'dessert', price: 140, isAvailable: true, description: 'Flaky pastry with honey and nuts.' },
      { id: '19', name: 'Fruit Platter', category: 'dessert', price: 180, isAvailable: true, description: 'Assorted seasonal fruit slices.' },
      { id: '20', name: 'Rice Pudding', category: 'dessert', price: 150, isAvailable: true, description: 'Creamy rice pudding with cinnamon.' },

      // Combo meals
      { id: '21', name: 'Family Feast', category: 'combo', price: 1450, isAvailable: true, description: 'Enough for 4 people with multiple Ethiopian dishes.' },
      { id: '22', name: 'Lunch Combo', category: 'combo', price: 650, isAvailable: true, description: 'Main dish, injera, and a refreshing drink.' },
    ];

    const foodPhotos = {
      wat: {
        url: '/assets/menu/wat.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Ethiopian_wat.jpg',
        alt: 'Ethiopian wat served with injera',
      },
      tibs: {
        url: '/assets/menu/tibs.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Mutton_tibs_and_injera.jpg',
        alt: 'Mutton tibs served with injera',
      },
      kitfo: {
        url: '/assets/menu/kitfo.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Kitfo_with_Ayibe..JPG',
        alt: 'Ethiopian kitfo made from minced raw beef with ayibe and injera',
      },
      goredGored: {
        url: '/assets/menu/gored-gored.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Gored_gored_plate,_July_2019.jpg',
        alt: 'Gored gored, traditional Ethiopian raw beef cubes',
      },
      fish: {
        url: '/assets/menu/fish.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Fresh_fish_food_from_hawassa_lake.jpg',
        alt: 'Fresh fish from Lake Hawassa, Ethiopia',
      },
      fasting: {
        url: '/assets/menu/fasting.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Ethiopian_fasting_platter.jpg',
        alt: 'Ethiopian fasting platter with injera and vegetable stews',
      },
      shiro: {
        url: '/assets/menu/shiro.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Sahring_Shiro_and_Tibs_in_Zweye,_Ethiopia.JPG',
        alt: 'Shiro and tibs served in Zweye, Ethiopia',
      },
      shiroWot: {
        url: '/assets/menu/shiro-wot.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Shiro_wet.jpg',
        alt: 'Ethiopian shiro wot chickpea stew served with injera',
      },
      injera: {
        url: '/assets/menu/injera.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Injera,_Fasting_Food,_Ethiopia_(11286899826).jpg',
        alt: 'Injera served with Ethiopian fasting food',
      },
      coffee: {
        url: '/assets/menu/coffee.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Ethiopian_Coffee_Ceremony_Set.jpg',
        alt: 'Traditional Ethiopian coffee ceremony set',
      },
      salad: {
        url: '/assets/menu/salad.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Salad,_Romaine_lettuce,_cucumber,_tomato,_green_pepper,_radish,_alfalfa_sprouts,_black_olives,_lemon_juice,_salt_%26_olive_oil_(7765310086).jpg',
        alt: 'Fresh salad with romaine, cucumber, and tomato',
      },
      lentilSoup: {
        url: '/assets/menu/lentil-soup.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Addis-Abeba-Cuisine_%C3%A9thiopienne_(13).jpg',
        alt: 'Ethiopian-style lentil stew served hot',
      },
      misirWot: {
        url: '/assets/menu/lentil-soup.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Addis-Abeba-Cuisine_%C3%A9thiopienne_(13).jpg',
        alt: 'Ethiopian-style red lentil stew',
      },
      avocado: {
        url: '/assets/menu/avocado.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Avocado_tomato_toast_-_Kenwood_Restaurant_-_Sarah_Stierch.jpg',
        alt: 'Avocado and tomato toast',
      },
      mango: {
        url: '/assets/menu/mango.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Rubicon_mango_drink.jpg',
        alt: 'Mango drink',
      },
      orange: {
        url: '/assets/menu/orange.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg',
        alt: 'Fresh orange juice',
      },
      soda: {
        url: '/assets/menu/soda.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Enjoy_soft_drink.jpg',
        alt: 'Soft drink',
      },
      baklava: {
        url: '/assets/menu/baklava.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Baklava_dessert_in_Marbella.jpg',
        alt: 'Baklava dessert pastry',
      },
      fruit: {
        url: '/assets/menu/fruit.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Exotic_Fruit_Plate,_Thorn_Tree_Cafe,_2025_(01).jpg',
        alt: 'Seasonal fruit plate',
      },
      ricePudding: {
        url: '/assets/menu/rice-pudding.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Rice_pudding_cinnamon.jpg',
        alt: 'Rice pudding with cinnamon',
      },
      platter: {
        url: '/assets/menu/ethiopian-platter.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Ethiopian_cuisine_fusion.jpg',
        alt: 'A selection of Ethiopian cuisine',
      },
      familyFeast: {
        url: '/assets/menu/family-feast.jpg',
        source: 'https://commons.wikimedia.org/wiki/File:Ethiopian_meal_called_Injera_with_veggies_and_meat.jpg',
        alt: 'Ethiopian family meal of injera with vegetables and meat',
      },
    };

    const categoryPhotos = {
      traditional: [foodPhotos.wat, foodPhotos.tibs, foodPhotos.kitfo, foodPhotos.fish],
      fasting: [foodPhotos.fasting, foodPhotos.shiro],
      starter: [foodPhotos.lentilSoup, foodPhotos.injera, foodPhotos.avocado],
      drink: [foodPhotos.coffee, foodPhotos.mango, foodPhotos.orange, foodPhotos.soda],
      dessert: [foodPhotos.baklava, foodPhotos.fruit, foodPhotos.ricePudding],
      combo: [foodPhotos.platter],
    };

    const dishPhotos = {
      'Gored Gored': foodPhotos.goredGored,
      'Shiro Wot': foodPhotos.shiroWot,
      'Misir Wot': foodPhotos.misirWot,
      Atikilit: foodPhotos.fasting,
      'Fresh Salad': foodPhotos.salad,
      'Ethiopian Lentil Soup': foodPhotos.lentilSoup,
      'Injera Basket': foodPhotos.injera,
      'Avocado Sandwich': foodPhotos.avocado,
      'Family Feast': foodPhotos.familyFeast,
    };

    const categoryPhotoIndexes = {};
    const menuWithImages = fullMenu.map((item) => {
      const photos = categoryPhotos[item.category] || [foodPhotos.platter];
      const photoIndex = categoryPhotoIndexes[item.category] || 0;
      categoryPhotoIndexes[item.category] = photoIndex + 1;
      const photo = dishPhotos[item.name] || photos[photoIndex % photos.length];

      return { ...item, imageUrl: photo.url, imageAlt: photo.alt, imageSourceUrl: photo.source };
    });

    const storedMenu = await readStoredMenu();
    const completeMenu = [...menuWithImages, ...storedMenu];
    const filtered = category
      ? completeMenu.filter((item) => item.category.toLowerCase() === category.toLowerCase())
      : completeMenu;

    return NextResponse.json({ success: true, items: filtered }, { status: 200 });
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve menu items.' },
      { status: 500 }
    );
  }
}

// POST /api/menu (Admin: create new menu item)
export async function POST(request) {
  let uploadedFilePath;

  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Sign in is required.' }, { status: 401 });
    }
    if (session.role !== 'staff') {
      return NextResponse.json({ success: false, error: 'Staff access is required.' }, { status: 403 });
    }

    const formData = await request.formData();
    const name = String(formData.get('name') || '').trim();
    const description = String(formData.get('description') || '').trim();
    const category = String(formData.get('category') || '').trim().toLowerCase();
    const priceValue = formData.get('price');
    const price = typeof priceValue === 'string' && priceValue.trim() ? Number(priceValue) : Number.NaN;
    const image = formData.get('image');

    if (!name || name.length > 100 || description.length > 500 || !Number.isFinite(price) || price < 0 || !menuCategoryValues.has(category)) {
      return NextResponse.json(
        { success: false, error: 'Enter a name, valid price, description, and menu category.' },
        { status: 400 }
      );
    }

    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json(
        { success: false, error: 'Choose a JPG, PNG, or WebP image.' },
        { status: 400 }
      );
    }

    if (image.size > maximumImageSize) {
      return NextResponse.json({ success: false, error: 'Images must be 5 MB or smaller.' }, { status: 413 });
    }

    const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    if (!extensions[image.type]) {
      return NextResponse.json({ success: false, error: 'Only JPG, PNG, or WebP images are allowed.' }, { status: 415 });
    }

    const imageBuffer = Buffer.from(await image.arrayBuffer());
    if (!matchesImageSignature(image.type, imageBuffer)) {
      return NextResponse.json({ success: false, error: 'The selected file is not a valid image.' }, { status: 415 });
    }

    const id = randomUUID();
    const fileName = `${id}.${extensions[image.type]}`;
    uploadedFilePath = join(menuUploadDirectory, fileName);
    await mkdir(menuUploadDirectory, { recursive: true });
    await writeFile(uploadedFilePath, imageBuffer, { flag: 'wx' });

    const newItem = {
      id,
      name,
      description,
      price,
      category,
      imageUrl: `/uploads/menu/${fileName}`,
      imageAlt: `${name} dish`,
      imageSourceUrl: '',
      isAvailable: true,
      createdAt: new Date().toISOString(),
    };

    const storedMenu = await readStoredMenu();
    await mkdir(join(process.cwd(), 'data'), { recursive: true });
    await writeFile(menuStorePath, JSON.stringify([...storedMenu, newItem], null, 2), 'utf8');

    return NextResponse.json(
      { success: true, item: newItem },
      { status: 201 }
    );
  } catch (error) {
    if (uploadedFilePath) await unlink(uploadedFilePath).catch(() => {});
    console.error('Error creating menu item:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload the menu image.' },
      { status: 500 }
    );
  }
}