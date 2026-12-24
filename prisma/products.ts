// Real products from https://www.rayzbornbags.com/ (read on 23 December 2026).
// Names, prices and details come from that site. Some repeated names have a colour added to tell them apart.
// Stock is NOT shown on that site, so every product starts with the number below. Set the real stock in the admin panel.
export const STARTING_STOCK = 100;

// Photos load from the brand's IndiaMART photo server.
const photo = (p: string) => {
  const [folder, file] = p.split("~");
  const dot = file.lastIndexOf(".");
  return `https://5.imimg.com/data5/SELLER/Default/${folder}/45002099/${file.slice(0, dot)}-1000x1000${file.slice(dot)}`;
};

type Row = [name: string, price: number, description: string, details: string, photos: string];

const list: Record<string, { about: string; rows: Row[] }> = {
  "Laptop Bags": {
    about: "Backpacks, messenger bags and sleeves for work and college.",
    rows: [
      ["Anti Theft Laptop Backpack", 1199, "A sleek, secure laptop backpack made from durable, water-resistant fabric.", "Material: Nylon; Capacity: 30 L; Laptop compartment: Yes; Colour: Blue", "2025/4/503382295/WJ/CK/DR~rb5124-1.jpg 2025/4/503382300/UO/LY/YY~rb5124-2.jpg 2025/4/503382304/MV/HF/PK~rb5124-3.jpg"],
      ["Anti Theft Travel Laptop Backpack", 1599, "A daypack for professionals and travellers, with smooth zips and a password lock.", "Material: Polyester; Capacity: 40 L; Lock type: Password lock; Laptop compartment: Yes; Colour: Black", "2025/5/513400130/QM/KB/BN~1.jpg 2025/5/513400136/JH/ZU/HR~4.jpg 2025/5/513400131/JI/PC/UG~2.jpg"],
      ["15.6 inch Messenger Laptop Bag", 699, "A laptop shoulder bag with padded compartments for a laptop and tablet, a mesh diary pocket and organiser sections.", "Material: Nylon; Laptop size: 15.6 inch; Water resistant; Closure: Zipper; Medium padding", "2025/4/503283244/JU/UT/RW~rb5264-1.jpg 2025/4/503283246/PN/FW/KB~rb5264-2.jpg 2025/4/503283248/SV/CL/WH~rb5264-3.jpg"],
      ["17 inch Messenger Laptop Bag", 599, "A sleek laptop bag with places for the charger, mobile, diary and tablet.", "Material: Nylon; Water resistant; Closure: Flap with buckle; Compartments: 2; Light padding", "2024/7/432803234/LR/UK/WF~customized-laptop-bags.jpeg 2024/7/432803235/OA/JG/HD~customized-laptop-bags.jpeg 2024/7/432803236/SM/YS/AQ~customized-laptop-bags.jpeg"],
      ["Laptop Backpack Bag (Red and Blue)", 650, "A backpack with a sporty look and durable build for school, college, office and travel.", "Material: Polyester; Laptop size: 15.6 inch; Logo printing available", "2026/5/606216589/PS/RD/TG~25-1.jpeg 2026/5/606216592/DY/IX/MB~25-2.jpeg 2026/5/606216590/SC/UU/GA~25-3.jpeg"],
      ["Laptop Backpack Casual Travel Bag", 899, "A large backpack for daily commutes and business travel.", "Material: Nylon and polyester; Capacity: 40 L; Laptop sleeve: Up to 17 inch; Opening: Top load", "2025/5/511949337/WO/TE/LB~31-1.jpeg 2025/5/511949343/ER/LJ/GL~31-2.jpeg 2025/5/511949348/LY/SP/JW~31-3.jpeg"],
      ["Office Laptop Bag", 499, "A spacious laptop bag with a contemporary design.", "Material: Polyester; Laptop size: 16 inch; Water resistant; Closure: Zipper; Logo printing available", "2024/7/432842616/PE/FU/ZN~img-20240102-wa0010.jpg"],
      ["Laptop Bag Backpack for Men and Women", 599, "A light, spacious backpack with 3 compartments, including a protected laptop section.", "Material: Polyester; Laptop section: Up to 17 inch; Compartments: 3; Logo printing available", "2025/5/512586846/OE/BG/CA~laptop-bag-airport-blue.jpg 2025/5/512586847/ZV/HH/IW~laptop-bag-black.jpg 2025/5/512586851/BG/MM/YB~laptop-bag-grey.jpg"],
      ["Stylish Backpack Laptop Bag", 620, "A modern laptop backpack in strong, water-resistant polyester.", "Material: Polyester; Laptop size: 15.6 inch; Water resistant; Logo printing available", "2026/5/605531192/RF/YW/VI~19-1.jpeg 2026/5/605531193/HX/OX/JO~19-2.jpeg 2026/5/605531194/JZ/MX/KP~19-3.jpeg"],
      ["Laptop Backpack Bag (Black)", 550, "A practical backpack that fits most 15.6 inch laptops and tablets.", "Material: Nylon; Laptop size: 15.6 inch; Logo printing and embroidery available", "2026/5/607393451/YM/CQ/AU~laptop-backpack-bag.jpeg 2026/5/607393449/FZ/AP/NI~laptop-backpack-bag.jpeg 2026/5/607393456/MS/DR/LG~laptop-backpack-bag.jpeg"],
      ["Laptop Backpack Bag (Blue)", 550, "A blue everyday backpack for books, laptop and lunch.", "Material: Polyester; Colour: Blue; Logo printing and embroidery available", "2025/5/511835306/LV/XC/GY~5-1.jpeg 2025/5/511835307/PC/QS/EC~5-2.jpeg 2025/5/511835309/SK/NJ/XE~5-3.jpeg"],
      ["Laptop Sleeve Cover", 399, "A sleek neoprene sleeve that protects against scratches and knocks.", "Material: Neoprene; Laptop size: 16 inch; Colour: Black; Finish: Matte", "2025/4/503281226/DT/NA/LH~rb5255-1.jpg 2025/4/503281228/XI/CH/YF~rb5255-2.jpg 2025/4/503281229/CK/QX/XP~rb5255-3.jpg"],
      ["Laptop and Tablet Sleeve Bag", 250, "A slim, compact bag for laptops and tablets from 8 to 11.6 inches.", "Material: Polyester; Closure: Slip in; Water resistant; Colour: Black", "2025/5/511284612/UW/EK/GS~rb5267-1.jpg 2025/5/511284629/QQ/AG/AW~rb5267-7.jpg 2025/5/511284616/HY/IN/MY~rb5267-2.jpg"],
    ],
  },
  "Backpacks": {
    about: "Drawstring, folding, college and hiking backpacks.",
    rows: [
      ["Dori Backpack Bag (Blue)", 150, "A drawstring bag with one large compartment, strong adjustable cords and a small pocket.", "Material: Polyester; Capacity: 25 L; Pockets: 1", "2025/5/511946993/WM/XN/KV~dori-backpack-bags.jpg 2025/5/511946982/DJ/US/JZ~dori-backpack-bags.jpg 2025/5/511946975/BJ/SS/AB~dori-backpack-bags.jpg"],
      ["Dori Backpack Bag (Black and Green)", 249, "A drawstring backpack for students, with a main compartment for books and a front zip pocket.", "Material: Nylon; Capacity: 30 L; Compartments: 1 plus 1 pocket; Unisex", "2025/4/503286157/ZI/AJ/KH~rb5273-1.jpg 2025/4/503286159/ZH/NT/SE~rb5273-2.jpg 2025/4/503286161/CV/NX/GN~rb5273-3.jpg"],
      ["Folding Travel Backpack", 449, "Folds small and opens into a full backpack for picnics, beach trips, travel and the gym.", "Material: Nylon; Laptop sleeve: Up to 14 inch; Opening: Top load", "2025/4/503288869/WJ/US/TJ~bag-274.jpg 2025/4/503288986/OS/OR/EX~rb5274-1.jpg 2025/4/503288988/PX/PJ/PN~rb5274-2.jpg"],
      ["Girls and Women Backpack", 699, "A compact printed backpack for everyday use, about 13.8 x 6 x 12.6 inches.", "Material: Nylon; Colour: Multicolour; Closure: Zipper", "2025/5/513337283/BZ/NM/FN~screenshot-2025-05-24-120711.jpg 2025/5/513337287/UU/XS/JL~screenshot-2025-05-24-120751.jpg 2025/5/513337288/AR/IT/EY~screenshot-2025-05-24-120811.jpg"],
      ["Women's Stylish Backpack", 399, "A small backpack for your phone, cards, cosmetics, tablet and umbrella.", "Material: Polyester; Capacity: Up to 10 L; Colour: Black; Closure: Flap with zipper", "2025/5/513339694/FO/IB/YT~screenshot-2025-05-24-121053.jpg 2025/5/513339704/UF/MP/LF~screenshot-2025-05-24-121151.jpg"],
      ["Girl Book Bag", 399, "A light backpack for books, with two compartments.", "Material: Nylon; Capacity: 25 L; Compartments: 2", "2025/4/501642876/QW/VI/BH~school-book-bag.jpg 2025/4/501642887/KV/YF/SA~school-book-bag.jpg 2025/4/501642893/ZY/KJ/AC~school-book-bag.jpg"],
      ["Girls College Bag", 550, "A roomy college backpack with a laptop compartment.", "Material: Nylon; Capacity: 30 L; Compartments: 2; Laptop compartment: Yes", "2024/5/416779629/QO/MO/VT~girls-college-bag.jpeg 2024/5/415107588/YH/BR/FA~girls-college-bag.jpeg 2024/5/415107591/YS/KT/UQ~girls-college-bag.jpeg"],
      ["Denim Classic Backpack", 1299, "A denim-look backpack with a spacious interior, 37 x 23 x 14 cm.", "Material: Polyester; Capacity: 30 L; Laptop size: 15.6 inch; Compartments: 2; Colour: Blue", "2025/5/513402643/SV/IP/OY~denim-classic-backpack.jpg 2025/5/513402645/HS/SX/GQ~denim-classic-backpack.jpg 2025/5/513402647/YI/RK/CC~denim-classic-backpack.jpg"],
      ["Hiking Backpack", 1300, "A top-loading rucksack with adjustable support for longer walks.", "Capacity: 51 to 60 L; Frameless; Water resistant; Colour: Navy blue", "2026/5/607389102/MW/IT/FX~hiking-backpack.jpg 2026/5/607389103/EN/SW/WA~hiking-backpack.jpg 2026/5/607389104/KI/KW/XB~hiking-backpack.jpg"],
    ],
  },
  "School Bags": {
    about: "Backpacks and trolley bags for school, from small classes to senior years.",
    rows: [
      ["Kids School Bag", 430, "A colourful backpack for young children.", "Material: Polyester; Colour: Blue", "2024/4/407872009/LX/BO/RL~kids-school-bag.png 2024/4/407871856/ZD/GM/GK~kids-school-bag.jpg 2024/4/407871859/PB/RR/SP~kids-school-bag.jpg"],
      ["Student Abacus Bag", 499, "A navy blue backpack for daily use, with contrast piping.", "Material: Canvas; Water resistant; Closure: Zipper; Logo printing available", "2025/5/512576256/AB/YC/XZ~9.jpg 2025/5/512576247/YD/EG/TA~8.jpg 2025/5/512576264/MI/PF/XW~10.jpg"],
      ["Nylon Printed School Bag", 499, "A bold printed school backpack sized for classes 4 and 5.", "Material: Nylon; Capacity: 16 to 20 L; Closure: Zip", "2025/4/501690172/WP/QY/VG~nylon-material-school-bags.jpg 2025/4/501690175/GI/NO/WU~nylon-material-school-bags.jpg 2025/4/501690177/PG/XY/ZL~nylon-material-school-bags.jpg"],
      ["Kids Trolley School Bag", 899, "A school backpack with a trolley and padded, adjustable shoulder straps. Roll it or carry it.", "Material: Nylon; Capacity: 20 to 30 L; Water resistant; Compartments: 2", "2025/4/503398664/MG/NA/AF~rb5135-1.jpg 2025/4/503398674/MW/SH/KA~rb5135-2.jpg 2025/4/503398679/ND/XO/RU~rb5135-3.jpg"],
      ["Designer School Bag", 550, "A sturdy school backpack for ages 12 to 16.", "Capacity: 20 to 30 L; Water resistant; Compartments: 3", "2024/8/440967019/QK/XU/FF~designer-school-bag.jpg 2024/8/440966998/SI/JA/MM~designer-school-bag.jpg 2024/8/440967003/GC/WR/AD~designer-school-bag.jpg"],
      ["School Bag for Boys (Teal)", 599, "A durable backpack that also works for a laptop, 19 x 13 x 8.75 inches.", "Material: Polyester; Capacity: 25 L; Compartments: 3; Machine wash", "2025/5/513334306/YJ/GW/EN~screenshot-2025-05-24-120314.jpg 2025/5/513334343/IJ/WU/JM~screenshot-2025-05-24-120528.jpg"],
      ["School Bag for Boys (Blue and Orange)", 550, "A bright, light school backpack with two compartments.", "Material: Nylon; Capacity: 25 L; Compartments: 2", "2024/4/407875743/TC/LE/YA~boys-school-bag.jpg 2025/4/501746009/HE/TU/KV~school-bag-for-boys.jpg 2024/4/407875744/ZY/ZQ/EU~boys-school-bag.jpg"],
      ["Jute School Bag", 450, "A brown jute backpack with a natural look.", "Material: Jute; Colour: Brown", "2024/7/432783973/NB/MT/JG~jute-school-bag.png 2024/7/432783975/IZ/JX/DB~jute-school-bag.png 2024/7/432783981/ZB/JR/KB~jute-school-bag.png"],
      ["Kids Pencil Bag", 250, "A pencil bag for pens, pencils and other small things.", "Material: Polyester; Compartments: 1; Unisex", "2025/4/503315201/OK/DI/FG~1.jpg 2025/4/503315202/WL/NL/SS~2.jpg 2025/4/503315204/NC/AF/XR~3.jpg"],
    ],
  },
  "Travel and Trolley Bags": {
    about: "Duffles, trolley bags and travel organisers.",
    rows: [
      ["Laptop Backpack with Trolley", 1599, "A laptop trolley backpack with a padded laptop and tablet pocket and an organiser section.", "Material: Polyester; Laptop size: 17 inch; Embroidery available", "2025/4/503406968/TA/US/OB~laptop-backpack-with-trolleys.jpg 2025/4/503406970/EZ/ES/IH~laptop-backpack-with-trolleys.jpg 2025/4/503406701/AE/XJ/KU~laptop-backpack-with-trolleys.jpg"],
      ["Computer Trolley Backpack", 1450, "A computer backpack on two wheels with a telescopic handle.", "Material: Nylon; Capacity: 31 to 40 L; Laptop size: Up to 17 inch; Wheels: 2", "2024/3/395977859/XT/ME/FT~computer-trolley-backpack.jpg 2024/3/395977861/GN/CH/NQ~computer-trolley-backpack.jpg"],
      ["Laptop Trolley Bag", 1800, "A laptop trolley bag with two smooth-rolling wheels, made for work travel.", "Material: Nylon; Laptop size: Up to 17 inch; Wheels: 2; Laptop and tablet sleeve", "2024/7/432784471/FD/ST/RB~laptop-trolley-bags.jpg 2024/7/432784555/YZ/JK/GW~laptop-trolley-bags.jpg"],
      ["Business Trolley Bag", 1700, "A neat cabin-style trolley for business trips.", "Material: Polyester; Size: Large; Wheels: 2; Water resistant", "2024/8/441166618/WJ/LR/VO~trolley-school-bag.jpg 2024/8/441166609/DT/EP/AM~trolley-school-bag.jpg"],
      ["Duffel Trolley Bag", 1600, "A duffel with wheels and a shoulder strap for longer trips.", "Material: Matty; Capacity: 55 L; Wheels: 2", "2024/1/374687667/UM/TT/TB~duffel-trolley-bags.jpg 2024/1/374687666/RS/PN/LE~duffel-trolley-bags.jpg"],
      ["Luggage Trolley Bag", 1500, "A soft-sided red luggage bag with strong straps.", "Type: Softside; Capacity: 30 L; Size: Large", "2024/7/432795073/EB/BY/GV~luggage-trolley-bag.jpeg 2024/7/432795074/VT/KA/SM~luggage-trolley-bag.jpeg 2024/7/432795082/RO/IG/SU~luggage-trolley-bag.jpeg"],
      ["Rexine Duffle Bag", 2500, "A classic tan rexine duffle with buckled front pockets.", "Material: Rexine; Capacity: 31 to 50 L; Closure: Zip", "2024/1/374667715/JZ/FI/HZ~duffle-bags.jpg 2024/1/374667714/CS/OW/VO~duffle-bags.jpg"],
      ["Travel Duffle Bag (Black)", 699, "A cylindrical duffle with double zips and plenty of room.", "Material: Nylon; Capacity: 60 L; Colour: Black; Zip: Double", "2025/4/501682405/CU/ZQ/UC~screenshot-2025-04-09-142506.jpg 2025/4/501682412/YO/RS/EE~screenshot-2025-04-09-151316.jpg"],
      ["Travel Duffle Bag (Red)", 700, "A versatile, spacious carry bag for easy travel and many other uses.", "Material: Nylon; Capacity: 60 L; Size: Large; Closure: Zip", "2025/8/540632204/PQ/VB/SO~12-1.jpeg 2025/8/540632207/VV/HW/WX~12-2.jpeg 2025/8/540632208/OY/MJ/QP~12-3.jpeg"],
      ["Casual Duffle Bag", 350, "A small duffle for the gym or an overnight stay.", "Material: Nylon; Capacity: 20 L; Compartments: 2; Size: Small", "2025/5/511279747/MU/AV/BW~rb5266-1.jpg 2025/5/511279750/MG/FM/DQ~rb5266-2.jpg 2025/5/511279752/YK/AE/AS~rb5266-3.jpg"],
      ["Trekking Duffle Bag", 450, "A 20 inch duffle in black and red for treks and trips.", "Material: Matty; Capacity: 40 L; Compartments: 2; Closure: Zipper", "2024/5/415107191/ZY/SW/UG~travel-luggage-bag.jpeg 2024/5/415107194/VL/EY/SJ~travel-luggage-bag.jpeg 2024/5/415107196/HJ/DQ/JA~travel-luggage-bag.jpeg"],
      ["Travel Toiletry Bag", 250, "A dual pouch for shaving items, make-up, chargers and other small essentials.", "Material: Nylon; Shape: Rectangular", "2025/4/503313313/AT/CM/BF~toiletry-bag.jpg 2025/4/503313314/PR/CL/PK~toiletry-bag.jpg"],
      ["Dual Pouch Travel Organiser", 449, "Keeps chargers, cables and small gadgets in one place.", "Material: Nylon; Closure: Double zipper; Compartments: 3; Size: Medium", "2025/4/503307421/DT/RM/WN~dual-pouch-travel-digital-bag-organizer.png 2025/4/503307424/FL/LT/MO~dual-pouch-travel-digital-bag-organizer.png 2025/4/503307432/YP/QA/ZZ~dual-pouch-travel-digital-bag-organizer.jpg"],
    ],
  },
  "Sling and Waist Bags": {
    about: "Messenger, sling and waist bags for daily essentials.",
    rows: [
      ["Leather Sling Messenger Bag", 549, "A crossbody bag for men and women, for going out, parties and office.", "Leather type: Leather; Colour: Black; Unisex; No laptop slot", "2025/4/503302569/PS/SY/ZL~rb5269-1.jpg 2025/4/503302571/CT/DE/QT~rb5269-2.jpg 2025/4/503302574/LP/BA/CU~rb5269-3.jpg"],
      ["Sling Cross Body Messenger Bag", 449, "A small canvas crossbody bag with a spacious main compartment.", "Material: Canvas; Plain design; Water resistant", "2025/4/503300043/LT/TP/LD~sling-messenger-cross-body-bag.jpg 2025/4/503300045/CM/YA/OJ~sling-messenger-cross-body-bag.jpg 2025/4/503300047/PZ/IC/BF~sling-messenger-cross-body-bag.jpg"],
      ["Side Sling Messenger Bag (Brown)", 535, "A unisex messenger bag with a separate compartment for a tablet.", "Material: Nylon; Colour: Brown; Water resistant; Compartments: 2; Closure: Zipper", "2025/4/503294524/ZH/UN/SH~rb5278-1.jpg 2025/4/503294525/ZT/RO/SH~rb5278-2.jpg 2025/4/503294529/ME/BB/QZ~rb5278-3.jpg"],
      ["Side Sling Messenger Bag (Grey)", 250, "Compact but roomy, for a bottle, wallet, cards and charger.", "Material: Nylon; Water resistant; Closure: Zipper", "2024/7/432802099/WY/RZ/PN~side-sling-messenger-bags.jpg 2024/7/432802102/FF/OQ/GA~side-sling-messenger-bags.jpg 2024/7/432802124/UW/BG/JU~side-sling-messenger-bags.jpg"],
      ["Sling Cum Pouch Waist Bag (Canvas)", 399, "A waist bag for small essentials that can also be worn as a sling.", "Material: Canvas; Pockets: 2; Water resistant; Strap: Adjustable", "2025/4/503327691/YA/OG/CZ~screenshot-2025-04-16-122509.jpg 2025/4/503327693/HV/ZF/KV~screenshot-2025-04-16-122541.jpg 2025/4/503327696/CD/WA/CE~screenshot-2025-04-16-122604.jpg"],
      ["Sling Cum Pouch Waist Bag (Polyester)", 599, "One spacious main compartment and a front zip pocket to stay organised on the go.", "Material: Polyester; Pockets: 2; Water resistant; Strap: Adjustable", "2025/5/512268066/AA/JP/QA~2.jpg 2025/5/512268065/MY/PC/XV~1.jpg 2025/5/512268069/AY/IZ/CM~3.jpg"],
    ],
  },
  "Tote and Lunch Bags": {
    about: "Cotton totes for shopping and insulated bags for lunch.",
    rows: [
      ["Women Tote Handbag", 299, "A medium canvas tote, light and strong enough for daily use, 17 x 14.5 x 4 inches.", "Material: Cotton canvas; Fabric weight: 210 GSM; Handle: Shoulder strap; Custom logo available", "2025/5/513101350/LY/DM/YI~a.jpg 2025/5/513101351/CI/VJ/XC~b.jpg 2025/5/513101352/XC/ZM/IA~c.jpg"],
      ["Women Tote Bag", 250, "A light, striped cotton tote for every day.", "Material: Cotton; Size: 18 x 18 inch", "2025/5/513106797/SN/II/WR~i.jpg 2025/5/513106799/PL/MW/ZM~j.jpg 2025/5/513106801/OK/VK/YY~k.jpg"],
      ["Plain Cotton Tote Bag", 150, "A cotton tote with room for daily and travel essentials.", "Printing: DTF print; Handle: Shoulder handle", "2025/5/513112067/FY/FA/WQ~o.jpg 2025/5/513112069/DK/TI/IA~p.jpg 2025/5/513112071/YQ/PH/ZI~q.jpg"],
      ["Square Lunch Box Bag", 150, "An insulated lunch bag with a zip top and a carry handle.", "Insulated; Capacity: 10 L; Closure: Zipper", "2025/4/501087630/ZS/ZA/XU~square-shape-lunch-bag.jpg 2025/4/501087631/RE/EE/AQ~square-shape-lunch-bag.jpg"],
      ["Lunch Bag", 170, "A compact, insulated lunch bag in water-resistant fabric.", "Insulated; Capacity: 1 lunch box; Closure: Zipper", "2025/5/511830381/PL/WX/TH~1-1.jpeg 2025/5/511830383/WS/DU/VI~1-2.jpeg"],
      ["Round Lunch Box Bag", 200, "A round lunch bag for school or office.", "Insulated; Capacity: 2 lunch boxes; Closure: Zipper; Colour: Blue", "2025/4/501088475/MI/JT/MR~6.jpg 2025/4/501088477/CA/PH/GF~7.jpg 2025/4/501088479/FK/YA/ZA~8.jpg"],
    ],
  },
};

export const catalogue = Object.entries(list).map(([name, c]) => ({
  name,
  description: c.about,
  products: c.rows.map(([n, price, description, details, photos]) => ({
    name: n, price, description, details: details.split("; ").join("\n"), images: photos.split(" ").map(photo),
  })),
}));
