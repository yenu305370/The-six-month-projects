// Addis Eats customer Application Logic

const STORAGE = {
    MENU: `addiseats_menu`,
    ORDERS: `addiseats_orders`,
    CART:`addiseseats_cart`,
    FAVORITES: `addiseats_favorites`,
    THEME: `addiseats_theme`
}

const LOCATION_DATA = {
  'Bole': { fee: 50, eta: '25-35 min' },
  'Kazanchis': { fee: 55, eta: '25-35 min' },
  'Old Airport': { fee: 65, eta: '35-45 min' },
  'Sarbet': { fee: 60, eta: '30-40 min' },
  'Mexico / Lideta': { fee: 65, eta: '35-45 min' },
  'Piassa / Arat Kilo': { fee: 75, eta: '40-50 min' },
  'Megenagna': { fee: 60, eta: '30-40 min' },
  'Gerji': { fee: 65, eta: '35-45 min' },
  'CMC / Ayat': { fee: 90, eta: '45-60 min' },
  'Lebu / Jomo': { fee: 85, eta: '45-55 min' },
  'Summit': { fee: 95, eta: '50-65 min' }
};

let menuList =[];
let Cart =[];
let favorite =[];
let activeCart = `all`;
let searchKeyword =  ``;

const el = {
    themeToggle: document.getElementById(`themeToggle`),
    menuSearch: document.getElementById(`menuSearch`),
    chips:  document.getElementById(`chips`),
    foodGrid: document.getElementById(`foodGrid`),

}