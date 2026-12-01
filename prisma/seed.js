require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { setupAdmin } = require('../utils/adminSetup');
const menuImages = require('../data/menu-images.json');

const prisma = new PrismaClient();

const IMAGES = {
  mocktails: '/menu/mocktails.jpg',
  shakes: '/menu/shakes.jpg',
  meals: '/menu/meals.jpg',
  bites: '/menu/bites.jpg',
  momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=700&auto=format&fit=crop&q=80',
  sandwiches: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&auto=format&fit=crop&q=80',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop&q=80',
  burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&auto=format&fit=crop&q=80',
  broasted: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=700&auto=format&fit=crop&q=80',
  buckets: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=700&auto=format&fit=crop&q=80',
  shawarma: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=700&auto=format&fit=crop&q=80',
};

async function main() {
  console.log('Seeding 1312 Cafe database with complete menu...');

  // Provision only from explicit credentials; reseeding preserves existing passwords.
  await setupAdmin(prisma);
  console.log('Admin setup checked.');

  // 2. Create 11 Categories
  const categories = [
    { name: 'Mocktails', image: IMAGES.mocktails },
    { name: 'Shakes', image: IMAGES.shakes },
    { name: 'Meals', image: IMAGES.meals },
    { name: 'Bites', image: IMAGES.bites },
    { name: 'Momos', image: IMAGES.momos },
    { name: 'Sandwiches', image: IMAGES.sandwiches },
    { name: 'Pizza', image: IMAGES.pizza },
    { name: 'Burgers', image: IMAGES.burgers },
    { name: 'Broasted Chicken', image: IMAGES.broasted },
    { name: 'Buckets', image: IMAGES.buckets },
    { name: 'Shawarma', image: IMAGES.shawarma },
  ];

  const categoryMap = new Map();
  for (const cat of categories) {
    const created = await prisma.category.upsert({ where: { name: cat.name }, update: {}, create: cat });
    categoryMap.set(created.name, created.id);
  }
  console.log(`Seeded ${categories.length} categories.`);

  // 3. Create All Products
  const products = [
    // 1. Mocktails
    { name: 'Minty Mojito', description: 'Refreshing blend of fresh mint, lime, and sparkling soda.', price: 59, isVeg: true, categoryName: 'Mocktails', image: '/menu/mocktails.jpg' },
    { name: 'Green Apple Mojito', description: 'Crisp green apple cooler muddled with mint and lime.', price: 59, isVeg: true, categoryName: 'Mocktails', image: 'https://www.thecocktaildb.com/images/media/drink/metwgh1606770327.jpg' },
    { name: 'Ocean Breeze', description: 'Chilled blue curacao citrus spritz over crushed ice.', price: 69, isVeg: true, categoryName: 'Mocktails', image: 'https://www.thecocktaildb.com/images/media/drink/vwxrsw1478251483.jpg' },
    { name: 'Spicy Guava', description: 'Pink guava mocktail with a tangy chilli-salt rim.', price: 89, isVeg: true, categoryName: 'Mocktails', image: 'https://www.thecocktaildb.com/images/media/drink/wfqmgm1630406820.jpg' },
    { name: 'Thirsty Watermelon', description: 'Sweet crushed watermelon cooler with fresh mint.', price: 99, isVeg: true, categoryName: 'Mocktails', image: 'https://www.thecocktaildb.com/images/media/drink/07iep51598719977.jpg' },

    // 2. Shakes
    { name: 'Classic Cold Coffee', description: 'Creamy café-style blended espresso and chilled milk.', price: 59, isVeg: true, categoryName: 'Shakes', image: '/menu/shakes.jpg' },
    { name: 'Strawberry Shake', description: 'Thick creamy milkshake blended with sweet strawberries.', price: 69, isVeg: true, categoryName: 'Shakes', image: 'https://www.thecocktaildb.com/images/media/drink/vdp2do1487603520.jpg' },
    { name: 'Oreo Shake', description: 'Rich chocolate milkshake blended with crunchy Oreo cookies.', price: 99, isVeg: true, categoryName: 'Shakes', image: 'https://www.thecocktaildb.com/images/media/drink/7j1z2e1487603414.jpg' },
    { name: 'KitKat Shake', description: 'Indulgent chocolate shake blended with crisp KitKat wafers.', price: 119, isVeg: true, categoryName: 'Shakes', image: 'https://www.thecocktaildb.com/images/media/drink/uqxqsy1468876703.jpg' },

    // 3. Meals
    { name: 'Veg Meal', description: 'Herb Chilli Burger + Salted Fries + Minty Mojito.', price: 199, isVeg: true, categoryName: 'Meals', image: '/menu/meals.jpg' },
    { name: 'Chicken Meal', description: 'Classic Chicken Burger + Salted Fries + Minty Mojito.', price: 199, isVeg: false, categoryName: 'Meals', image: 'https://www.themealdb.com/images/media/meals/lgmnff1763789847.jpg' },

    // 4. Bites
    { name: 'French Fries', description: 'Classic golden crispy salted potato fries.', price: 89, isVeg: true, categoryName: 'Bites', image: '/menu/bites.jpg' },
    { name: 'Peri Peri Fries', description: 'Crispy fries tossed in bold spicy peri peri seasoning.', price: 119, isVeg: true, categoryName: 'Bites', image: 'https://www.themealdb.com/images/media/meals/j223gc1784579841.jpg' },
    { name: 'BBQ Cheese Fries', description: 'Golden fries topped with smoky BBQ glaze and melted cheese.', price: 129, isVeg: true, categoryName: 'Bites', image: 'https://www.themealdb.com/images/media/meals/vdwloy1713225718.jpg' },
    { name: 'Cheesy Fries', description: 'Hot crispy fries smothered in rich molten cheese sauce.', price: 139, isVeg: true, categoryName: 'Bites', image: 'https://www.themealdb.com/images/media/meals/020z181619788503.jpg' },
    { name: 'Chicken Cheesy Fries', description: 'Loaded fries topped with seasoned chicken and melted cheese.', price: 149, isVeg: false, categoryName: 'Bites', image: 'https://www.themealdb.com/images/media/meals/nmxec11782498644.jpg' },
    { name: 'Fried Chicken Fries', description: 'Crispy fries loaded with crunchy fried chicken bites.', price: 169, isVeg: false, categoryName: 'Bites', image: 'https://www.themealdb.com/images/media/meals/9ya6o71780262651.jpg' },

    // 5. Momos (10 pcs)
    { name: 'Veg Steam Momos (10 pcs)', description: 'Steam Momos (10 pcs) — delicate veg dumplings with spicy red chutney.', price: 119, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/uyqrrv1511553350.jpg' },
    { name: 'Chicken Steam Momos (10 pcs)', description: 'Steam Momos (10 pcs) — juicy minced chicken dumplings with spicy chutney.', price: 139, isVeg: false, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/jbw8m11780155348.jpg' },
    { name: 'Paneer Steam Momos (10 pcs)', description: 'Steam Momos (10 pcs) — spiced paneer-stuffed dumplings with house dip.', price: 149, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/sfahy01763752319.jpg' },
    { name: 'Veg Peri Peri Fried Momos (10 pcs)', description: 'Fried Peri Peri Momos (10 pcs) — crisp veg momos tossed in fiery peri peri.', price: 139, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/oemdp11779556068.jpg' },
    { name: 'Chicken Peri Peri Fried Momos (10 pcs)', description: 'Fried Peri Peri Momos (10 pcs) — crispy chicken momos with peri peri dust.', price: 159, isVeg: false, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/dd7t4d1764877271.jpg' },
    { name: 'Paneer Peri Peri Fried Momos (10 pcs)', description: 'Fried Peri Peri Momos (10 pcs) — golden paneer momos in spicy peri peri.', price: 169, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/tsdbcq1764795636.jpg' },
    { name: 'Veg Kurkure Momos (10 pcs)', description: 'Kurkure Momos (10 pcs) — ultra-crunchy breaded veg momos with dip.', price: 149, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/45xxr21593348847.jpg' },
    { name: 'Chicken Kurkure Momos (10 pcs)', description: 'Kurkure Momos (10 pcs) — extra-crispy coated chicken momos.', price: 169, isVeg: false, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/bjeq6g1782505296.jpg' },
    { name: 'Paneer Kurkure Momos (10 pcs)', description: 'Kurkure Momos (10 pcs) — crunchy golden paneer momos served hot.', price: 179, isVeg: true, categoryName: 'Momos', image: 'https://www.themealdb.com/images/media/meals/g6xb8m1764875029.jpg' },

    // 6. Sandwiches
    { name: 'Veg Chutney Sandwich', description: 'Veg Sandwiches — fresh cucumber, tomato, and house green mint chutney.', price: 79, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/djdg8l1784578885.jpg' },
    { name: 'Cheese Corn Sandwich', description: 'Veg Sandwiches — sweet golden corn and melted mozzarella.', price: 89, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/j80gmw1764372176.jpg' },
    { name: 'Veg Grill Sandwich', description: 'Veg Sandwiches — spiced veggies grilled crisp with butter.', price: 99, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/xr0n4r1576788363.jpg' },
    { name: 'Veg Cheese Garlic Sandwich', description: 'Veg Sandwiches — roasted garlic butter, veggies, and melted cheese.', price: 119, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/sbx7n71587673021.jpg' },
    { name: 'Bombay Masala Sandwich', description: 'Veg Sandwiches — classic Bombay spiced potato mash, chutney, and veggies.', price: 119, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/xutquv1505330523.jpg' },
    { name: 'Chipotle Chicken Sandwich', description: 'Chicken Sandwiches — shredded chicken in smoky chipotle mayo.', price: 99, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/wooxjq1784663522.jpg' },
    { name: 'Chicken Garlic Sandwich', description: 'Chicken Sandwiches — savoury garlic-seasoned chicken and herbs.', price: 99, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/ae6clc1760524712.jpg' },
    { name: 'Chicken Tikka Sandwich', description: 'Chicken Sandwiches — tandoori-spiced chicken tikka with mint mayo.', price: 119, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/o93jur1782769321.jpg' },
    { name: 'Chicken Club Sandwich', description: 'Chicken Sandwiches — triple-layered loaded chicken club sandwich.', price: 139, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/sypxpx1515365095.jpg' },
    { name: 'Melting Chicken Cheese Sandwich', description: 'Chicken Sandwiches — tender chicken overflowing with molten cheese.', price: 159, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/fk80jp1763280767.jpg' },
    // Sandwich Add-Ons
    { name: 'Extra Cheese (Sandwich Add-On)', description: 'Sandwich Add-On — extra layer of melted cheese.', price: 20, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/uuuspp1511297945.jpg' },
    { name: 'Extra Corn (Sandwich Add-On)', description: 'Sandwich Add-On — extra sweet golden corn.', price: 20, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/syqypv1486981727.jpg' },
    { name: 'Extra Chicken (Sandwich Add-On)', description: 'Sandwich Add-On — extra portion of seasoned chicken.', price: 30, isVeg: false, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/mp9z0i1782238092.jpg' },
    { name: 'Extra Veggies (Sandwich Add-On)', description: 'Sandwich Add-On — extra fresh garden veggies.', price: 30, isVeg: true, categoryName: 'Sandwiches', image: 'https://www.themealdb.com/images/media/meals/wruvqv1511880994.jpg' },

    // 7. Pizza
    { name: 'Margherita Pizza', description: 'Veg Pizza — classic tomato base with melted mozzarella and basil.', price: 99, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/lrfdwz1764438393.jpg' },
    { name: 'Cheese Chilly Pizza', description: 'Veg Pizza — fiery green chillies and generous mozzarella.', price: 119, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/wf49qs1763075222.jpg' },
    { name: 'Golden Corn Pizza', description: 'Veg Pizza — sweet golden corn kernels on a cheesy crust.', price: 139, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/x0lk931587671540.jpg' },
    { name: 'Fresh Farm Pizza', description: 'Veg Pizza — bell peppers, onions, tomatoes, and crisp veggies.', price: 149, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/1529446352.jpg' },
    { name: "Exotic Mushroom Pizza (Chef's Special)", description: "Veg Pizza (Chef's Special) — herb-roasted mushrooms and rich mozzarella.", price: 159, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/qxytrx1511304021.jpg' },
    { name: 'Veg Melting Cheese Pizza', description: 'Veg Pizza — extra-indulgent molten cheese blend on crisp crust.', price: 179, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/qtuwxu1468233098.jpg' },
    { name: "Paneer Tikka Pizza (Chef's Special)", description: "Veg Pizza (Chef's Special) — char-grilled paneer tikka, peppers, and onions.", price: 199, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/qrqywr1503066605.jpg' },
    { name: 'Classic Chicken Pizza', description: 'Chicken Pizza — seasoned chicken chunks with mozzarella.', price: 139, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/8rfd4q1764112993.jpg' },
    { name: 'Garlic Chicken Pizza', description: 'Chicken Pizza — roasted garlic chicken and herbs.', price: 159, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/13fg4j1764441982.jpg' },
    { name: 'Peri Peri Chicken Pizza', description: 'Chicken Pizza — spicy peri peri chicken and red onions.', price: 159, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/jgl9qq1764437635.jpg' },
    { name: 'Tandoori Chicken Pizza', description: 'Chicken Pizza — smoky tandoori chicken tikka and capsicum.', price: 179, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/kgfh3q1763075438.jpg' },
    { name: 'Melting Cheese Chicken Pizza', description: 'Chicken Pizza — loaded chicken with double molten cheese.', price: 199, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg' },
    { name: 'Customize Your Own Pizza (Half N Half)', description: 'Half N Half Pizza — choose any two flavours from Veg or Chicken Pizza.', price: 239, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/5tf8j11782236249.jpg' },
    // Pizza Add-Ons
    { name: 'Extra Paneer (Pizza Add-On)', description: 'Pizza Add-On — extra spiced paneer cubes.', price: 30, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/m0p0j81765568742.jpg' },
    { name: 'Extra Chicken (Pizza Add-On)', description: 'Pizza Add-On — extra seasoned chicken topping.', price: 30, isVeg: false, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/sytuqu1511553755.jpg' },
    { name: 'Extra Cheese (Pizza Add-On)', description: 'Pizza Add-On — extra mozzarella cheese.', price: 30, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/wrssvt1511556563.jpg' },
    { name: 'Extra Veggies (Pizza Add-On)', description: 'Pizza Add-On — extra bell peppers, onions, and veggies.', price: 30, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/pkopc31683207947.jpg' },
    { name: 'Extra Corn (Pizza Add-On)', description: 'Pizza Add-On — extra sweet golden corn.', price: 20, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/z0ageb1583189517.jpg' },
    { name: 'Extra Mushroom (Pizza Add-On)', description: 'Pizza Add-On — extra sliced mushrooms.', price: 30, isVeg: true, categoryName: 'Pizza', image: 'https://www.themealdb.com/images/media/meals/vtqxtu1511784197.jpg' },

    // 8. Burgers
    { name: 'Veggie Burger', description: 'Veg Burgers — crispy vegetable patty with lettuce and mayo.', price: 69, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/k420tj1585565244.jpg' },
    { name: 'Herb Chilli Burger', description: 'Veg Burgers — herb-spiced veg patty with zesty chilli sauce.', price: 89, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/ursuup1487348423.jpg' },
    { name: 'Veg Mexican Burger', description: 'Veg Burgers — Mexican salsa, jalapeños, and crunchy veg patty.', price: 119, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/41cxjh1683207682.jpg' },
    { name: 'Veg BBQ Burger', description: 'Veg Burgers — smoky BBQ glazed veg patty with crisp slaw.', price: 129, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/3m8yae1763257951.jpg' },
    { name: "Double Cheese Burger (Chef's Special)", description: "Veg Burgers (Chef's Special) — double patty with double melted cheese.", price: 139, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/tbj1bs1764118062.jpg' },
    { name: "Veg Jumbo Burger (Chef's Special)", description: "Veg Burgers (Chef's Special) — stacked jumbo veg burger with house sauce.", price: 159, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/zub3s91764110535.jpg' },
    { name: 'Classic Chicken Burger', description: 'Fried Chicken Burgers — crispy chicken fillet with lettuce and mayo.', price: 89, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/02s6gc1763799560.jpg' },
    { name: 'Chicken Spicy Burger', description: 'Fried Chicken Burgers — fiery spiced crispy chicken burger.', price: 99, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/flrajf1762341295.jpg' },
    { name: 'Mexican Chicken Burger', description: 'Fried Chicken Burgers — crispy chicken with salsa and jalapeños.', price: 109, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/urtpqw1487341253.jpg' },
    { name: 'BBQ Chicken Burger', description: 'Fried Chicken Burgers — crispy chicken glazed in smoky BBQ sauce.', price: 129, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/ra2k8a1764365055.jpg' },
    { name: 'Tandoori Chicken Burger', description: 'Fried Chicken Burgers — tandoori-spiced chicken with mint mayo.', price: 139, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/qwicc91764368097.jpg' },
    { name: "Jumbo Chicken Burger (Chef's Special)", description: "Fried Chicken Burgers (Chef's Special) — towering double-crunch chicken burger.", price: 179, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/zadvgb1699012544.jpg' },
    // Burger Add-Ons
    { name: 'Extra Cheese (Burger Add-On)', description: 'Burger Add-On — extra melted cheese slice.', price: 20, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/81ahfr1784394567.jpg' },
    { name: 'Extra Chicken (Burger Add-On)', description: 'Burger Add-On — extra crispy chicken fillet.', price: 30, isVeg: false, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/z267f71764364072.jpg' },
    { name: 'Extra Veg Patty (Burger Add-On)', description: 'Burger Add-On — extra crispy veg patty.', price: 30, isVeg: true, categoryName: 'Burgers', image: 'https://www.themealdb.com/images/media/meals/60oc3k1699009846.jpg' },

    // 9. Broasted Chicken
    { name: 'Chicken Popcorn (12 pcs)', description: '12 pcs — bite-sized crispy golden seasoned chicken popcorn.', price: 119, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/feh9k21784665694.jpg' },
    { name: 'Chicken Strips (3 pcs)', description: '3 pcs — tender, crunchy broasted chicken breast strips.', price: 120, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/4hzyvq1763792564.jpg' },
    { name: 'Chicken Strips (6 pcs)', description: '6 pcs — shareable pack of crunchy broasted chicken strips.', price: 219, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg' },
    { name: 'Chicken Drumstick (3 pcs)', description: '3 pcs — juicy broasted chicken drumsticks with crisp golden crust.', price: 179, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/er4d081765186828.jpg' },
    { name: 'Chicken Drumstick (6 pcs)', description: '6 pcs — family-size pack of crispy broasted drumsticks.', price: 349, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/cj56fs1762340001.jpg' },
    { name: 'Chicken Wings (3 pcs)', description: '3 pcs — crispy, flavour-packed broasted hot wings.', price: 89, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/tyywsw1505930373.jpg' },
    { name: 'Chicken Wings (6 pcs)', description: '6 pcs — 6-piece pack of crispy broasted hot wings.', price: 179, isVeg: false, categoryName: 'Broasted Chicken', image: 'https://www.themealdb.com/images/media/meals/qpxvuq1511798906.jpg' },

    // 10. Buckets
    { name: 'Budget Bucket', description: '1 Drumstick + 1 Strip + 1 Hot Wing.', price: 159, isVeg: false, categoryName: 'Buckets', image: 'https://www.themealdb.com/images/media/meals/pqulvm1763282839.jpg' },
    { name: 'Small Bucket', description: '2 Drumsticks + 6 Strips + 6 Hot Wings.', price: 489, isVeg: false, categoryName: 'Buckets', image: 'https://www.themealdb.com/images/media/meals/qptpvt1487339892.jpg' },
    { name: 'Family Bucket', description: '4 Drumsticks + 12 Strips + 12 Hot Wings.', price: 899, isVeg: false, categoryName: 'Buckets', image: 'https://www.themealdb.com/images/media/meals/1525872624.jpg' },

    // 11. Shawarma — Peeta Rolls
    { name: 'Classic Chicken Shawarma (Peeta Roll)', description: 'Peeta Roll — slow-roasted chicken with garlic sauce and pickles.', price: 69, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/kcv6hj1598733479.jpg' },
    { name: 'Hot and Spicy Shawarma (Peeta Roll)', description: 'Peeta Roll — fiery chilli-garlic chicken shawarma wrap.', price: 79, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/i8l2fu1763742525.jpg' },
    { name: 'Cheesy Shawarma (Peeta Roll)', description: 'Peeta Roll — roasted chicken shawarma loaded with melted cheese.', price: 99, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/swo87v1763595282.jpg' },
    { name: 'Peri Peri Shawarma (Peeta Roll)', description: 'Peeta Roll — tender chicken tossed in bold peri peri spice.', price: 119, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/hcg6l91763596970.jpg' },
    { name: 'BBQ Shawarma (Peeta Roll)', description: 'Peeta Roll — smoky hickory BBQ chicken wrapped in warm pita.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/7ytdtz1784833420.jpg' },
    { name: 'Mexican Cheese Shawarma (Peeta Roll)', description: 'Peeta Roll — salsa, jalapeños, and melted cheese shawarma.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/bqx8mc1782684286.jpg' },
    { name: 'Tandoori Shawarma (Peeta Roll)', description: 'Peeta Roll — tandoori-spiced chicken with mint chutney.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/ji3mho1782499823.jpg' },
    { name: 'Afgani Shawarma (Peeta Roll)', description: 'Peeta Roll — rich, creamy Afgani-spiced chicken wrap.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/zry07j1763779321.jpg' },

    // 11. Shawarma — Tortilla Rolls
    { name: 'Classic Chicken Shawarma (Tortilla Roll)', description: 'Tortilla Roll — slow-roasted chicken with garlic sauce in soft tortilla.', price: 89, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/fqpqml1764359125.jpg' },
    { name: 'Hot and Spicy Shawarma (Tortilla Roll)', description: 'Tortilla Roll — fiery chilli-garlic chicken in soft tortilla.', price: 99, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/z458v91763817681.jpg' },
    { name: 'Cheesy Shawarma (Tortilla Roll)', description: 'Tortilla Roll — roasted chicken loaded with melted cheese.', price: 119, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/1549542994.jpg' },
    { name: 'Peri Peri Shawarma (Tortilla Roll)', description: 'Tortilla Roll — chicken tossed in zesty peri peri spice.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/5q88l31784664151.jpg' },
    { name: 'BBQ Shawarma (Tortilla Roll)', description: 'Tortilla Roll — smoky BBQ chicken wrapped in warm tortilla.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/g7jomp1763763994.jpg' },
    { name: 'Mexican Cheese Shawarma (Tortilla Roll)', description: 'Tortilla Roll — jalapeños, salsa, and melted Mexican cheese.', price: 129, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/4xcfai1763765676.jpg' },
    { name: 'Tandoori Shawarma (Tortilla Roll)', description: 'Tortilla Roll — tandoori chicken tikka with mint mayo.', price: 149, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/xjii2g1784836867.jpg' },
    { name: 'Afgani Shawarma (Tortilla Roll)', description: 'Tortilla Roll — creamy Afgani-marinated chicken tortilla wrap.', price: 149, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/tvtxpq1511464705.jpg' },

    // 11. Shawarma — Open Shawarma & Salads
    { name: 'Open Shawarma', description: 'Open Shawarma & Salads — deconstructed shawarma platter with pita, fries, and garlic dip.', price: 149, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/rwvw8q1765660071.jpg' },
    { name: 'Open Cheesy Shawarma', description: 'Open Shawarma & Salads — open shawarma platter baked with molten cheese.', price: 169, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/5jdtie1763289302.jpg' },
    { name: 'Chicken Peri Peri Salad', description: 'Open Shawarma & Salads — fresh greens topped with peri peri chicken.', price: 159, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/fg7d641784666908.jpg' },
    { name: 'Chicken BBQ Salad', description: 'Open Shawarma & Salads — crisp salad bowl with smoky BBQ chicken.', price: 159, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/x0mreq1784577446.jpg' },
    { name: 'Chicken Tandoori Salad', description: 'Open Shawarma & Salads — fresh greens with tandoori chicken.', price: 159, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/tvvxpv1511191952.jpg' },

    // 11. Shawarma Add-Ons
    { name: 'Extra Cheese (Shawarma Add-On)', description: 'Shawarma Add-On — extra melted cheese.', price: 20, isVeg: true, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/rvtvuw1511190488.jpg' },
    { name: 'Extra Veggies (Shawarma Add-On)', description: 'Shawarma Add-On — extra fresh crunchy veggies.', price: 20, isVeg: true, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/zdyurx1783801146.jpg' },
    { name: 'Extra Chicken (Shawarma Add-On)', description: 'Shawarma Add-On — extra roasted shawarma chicken.', price: 30, isVeg: false, categoryName: 'Shawarma', image: 'https://www.themealdb.com/images/media/meals/wurrux1468416624.jpg' },
  ];

  for (const prod of products) {
    const categoryId = categoryMap.get(prod.categoryName);
    if (categoryId && !await prisma.product.findFirst({ where: { name: prod.name, categoryId } })) {
      await prisma.product.create({
        data: {
          name: prod.name,
          description: prod.description,
          price: prod.price,
          image: menuImages[prod.name] || prod.image,
          available: true,
          isVeg: prod.isVeg,
          categoryId,
        },
      });
    }
  }
  console.log(`Seeded ${products.length} products.`);

  // 4. Create Coupons
  for (const coupon of [
    { code: 'WELCOME10', discount: 10.0, active: true },
    { code: 'FREE1312', discount: 13.12, active: true },
  ]) {
    await prisma.coupon.upsert({ where: { code: coupon.code }, update: {}, create: coupon });
  }
  console.log('Coupons seeded.');
  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
