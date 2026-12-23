// 16 hardcoded products. Prices are in dollars.
// stock: available quantity (hardcoded, optional). A product without it has no stock information.
// image: path relative to the site root (resolve it with the app's base URL), a 600x450 JPEG in public/images/products/.
// imageAlt: describes the photo. credit: who took it and under which licence (full list: public/images/CREDITS.md).
const UNSPLASH_LICENSE = 'Unsplash License'
const unsplash = (author, authorUrl, sourceUrl) => ({ author, authorUrl, sourceUrl, license: UNSPLASH_LICENSE })

export const products = [
  {
    id: 1, name: 'Canvas Backpack', price: 54.0, category: 'Bags', stock: 3,
    image: 'images/products/canvas-backpack.jpg',
    imageAlt: 'Navy canvas backpack with a small yellow tag, standing on a white floor',
    credit: unsplash('Sun Lingyan', 'https://unsplash.com/@sunlingyan', 'https://unsplash.com/photos/black-backpack-on-white-floor-_H0fjILH5Vw'),
  },
  {
    id: 2, name: 'Steel Water Bottle', price: 22.5, category: 'Drinkware', stock: 40,
    image: 'images/products/steel-water-bottle.jpg',
    imageAlt: 'Matte green insulated steel water bottle against a white background',
    credit: unsplash('Joan Tran', 'https://unsplash.com/@joanofarts', 'https://unsplash.com/photos/green-bottle-on-white-table-reEySFadyJQ'),
  },
  {
    id: 3, name: 'Wireless Earbuds', price: 79.99, category: 'Audio', stock: 5,
    image: 'images/products/wireless-earbuds.jpg',
    imageAlt: 'White wireless earbuds and charging case on a blue surface',
    credit: unsplash('John M. Smit', 'https://unsplash.com/@john_smit', 'https://unsplash.com/photos/white-apple-airpods-charging-case-Mc5EwlPC3zA'),
  },
  {
    id: 4, name: 'Desk Lamp', price: 34.0, category: 'Home', stock: 18,
    image: 'images/products/desk-lamp.jpg',
    imageAlt: 'Black adjustable desk lamp glowing on a white desk beside a laptop',
    credit: unsplash('Rich Tervet', 'https://unsplash.com/@byrichtervet', 'https://unsplash.com/photos/gray-laptop-computer-turned-on-q2GNdFmhxx4'),
  },
  {
    id: 5, name: 'Notebook 3-Pack', price: 12.5, category: 'Stationery', stock: 0,
    image: 'images/products/notebook.jpg',
    imageAlt: 'Spiral-bound notebook with a pen resting on its ruled page',
    credit: unsplash('Justin Morgan', 'https://unsplash.com/@justin_morgan', 'https://unsplash.com/photos/black-pen-on-white-notebook-Hx-4TbpsoIw'),
  },
  {
    id: 6, name: 'Ceramic Mug', price: 14.0, category: 'Drinkware', stock: 25,
    image: 'images/products/ceramic-mug.jpg',
    imageAlt: 'Plain white ceramic mug on a light grey background',
    credit: unsplash('Mediamodifier', 'https://unsplash.com/@mediamodifier', 'https://unsplash.com/photos/a-white-coffee-mug-xf38DdLyBvI'),
  },
  {
    id: 7, name: 'Running Socks', price: 9.99, category: 'Apparel', stock: 60,
    image: 'images/products/running-socks.jpg',
    imageAlt: 'Three pairs of knitted socks in grey, purple and yellow',
    credit: unsplash('Mockup Graphics', 'https://unsplash.com/@mockupgraphics', 'https://unsplash.com/photos/blue-and-black-socks-on-white-background-YHmZBuNCLvQ'),
  },
  {
    id: 8, name: 'Yoga Mat', price: 38.0, category: 'Fitness', stock: 2,
    image: 'images/products/yoga-mat.jpg',
    imageAlt: 'Two rolled-up yoga mats, one red and one green, standing against a wall',
    credit: unsplash('Tuaans', 'https://unsplash.com/@tuaans_', 'https://unsplash.com/photos/two-rolled-yoga-mats-stand-against-a-wall-YmaOkRjoBVc'),
  },
  {
    id: 9, name: 'Phone Stand', price: 11.0, category: 'Tech',
    image: 'images/products/phone-stand.jpg',
    imageAlt: 'Smartphone resting on a black charging stand on a wooden desk',
    credit: unsplash('Nubelson Fernandes', 'https://unsplash.com/@nublson', 'https://unsplash.com/photos/black-android-smartphone-on-brown-wooden-table-S8xWhJFidWQ'),
  },
  {
    id: 10, name: 'Sunglasses', price: 46.0, category: 'Accessories', stock: 12,
    image: 'images/products/sunglasses.jpg',
    imageAlt: 'Black-framed sunglasses with grey gradient lenses on a white surface',
    credit: unsplash('Kiran CK', 'https://unsplash.com/@kiranck123', 'https://unsplash.com/photos/black-framed-sunglasses-on-white-surface-lSl94SZHRgA'),
  },
  {
    id: 11, name: 'Bluetooth Speaker', price: 59.0, category: 'Audio', stock: 1,
    image: 'images/products/bluetooth-speaker.jpg',
    imageAlt: 'Small white portable Bluetooth speaker with a leather strap on a wooden table',
    credit: unsplash('Nicolas J Leclercq', 'https://unsplash.com/@nicolasjleclercq', 'https://unsplash.com/photos/white-and-silver-portable-speaker-on-brown-wooden-table-gbG65gRAGx4'),
  },
  {
    id: 12, name: 'Beanie Hat', price: 18.0, category: 'Apparel', stock: 30,
    image: 'images/products/beanie-hat.jpg',
    imageAlt: 'Black knitted beanie hat with a small round label',
    credit: unsplash('Ryan Hoffman', 'https://unsplash.com/@ryanhoffman007', 'https://unsplash.com/photos/black-knit-cap-on-white-surface-2BK0JEwQSpQ'),
  },
  {
    id: 13, name: 'Plant Pot', price: 16.5, category: 'Home', stock: 7,
    image: 'images/products/plant-pot.jpg',
    imageAlt: 'Aloe-style succulent in a mint-green ceramic pot',
    credit: unsplash('Galina N', 'https://unsplash.com/@galina88', 'https://unsplash.com/photos/green-succulent-in-teal-ceramic-vase-miziNqvJx5M'),
  },
  {
    id: 14, name: 'Mechanical Keyboard', price: 89.0, category: 'Tech', stock: 6,
    image: 'images/products/mechanical-keyboard.jpg',
    imageAlt: 'Compact black mechanical keyboard with a red accent key on a light surface',
    credit: unsplash('Martin Garrido', 'https://unsplash.com/@martingarrido', 'https://unsplash.com/photos/black-computer-keyboard-on-white-table-cVUPic1cbd4'),
  },
  {
    id: 15, name: 'Sticker Pack', price: 5.0, category: 'Stationery', stock: 80,
    image: 'images/products/sticker-pack.jpg',
    imageAlt: 'Sheet of illustrated space-themed stickers on a yellow background',
    credit: unsplash('MK +2', 'https://unsplash.com/@mkmasdos', 'https://unsplash.com/photos/a-bunch-of-stickers-on-a-yellow-background-zzHJ3VSKrZg'),
  },
  {
    id: 16, name: 'Throw Blanket', price: 42.0, category: 'Home', stock: 4,
    image: 'images/products/throw-blanket.jpg',
    imageAlt: 'Cream armchair with a white fringed throw blanket draped over one arm',
    credit: unsplash('Costa Live', 'https://unsplash.com/@vendedorescostalive', 'https://unsplash.com/photos/a-cozy-armchair-with-a-white-blanket-draped-over-it-G3ljETYuoo8'),
  },
]
