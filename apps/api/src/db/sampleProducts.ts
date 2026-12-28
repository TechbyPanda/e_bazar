// The web app's own files: apps/web/public/images/products. Photographers and licences are in CREDITS.md there.
function imageFor(slug: string) {
  return `/images/products/${slug}.jpg`;
}

export const SAMPLE_PRODUCTS = [
  {
    name: "Striped cotton tote",
    description:
      "A roomy canvas bag with navy stripes, stitched in Kolkata from thick cotton. It holds a laptop, a lunch box and the evening's vegetables, and stands up on its own.\n\nSize: 45 × 32 cm. Care: spot clean, dry in the shade.",
    pricePaise: 49_900,
    imageUrl: imageFor("cotton-tote"),
    stock: 25,
  },
  {
    name: "Brass panch aarti diya",
    description:
      "A five-flame aarti lamp with a handle, cast in solid brass and finished by hand in Moradabad. Use it with ghee or oil and cotton wicks, for daily puja or a Diwali evening.\n\nLength: 18 cm. Care: rub with lemon and salt to bring back the shine.",
    pricePaise: 89_900,
    imageUrl: imageFor("brass-diya"),
    stock: 40,
  },
  {
    name: "Block-printed bedsheet",
    description:
      "A double bedsheet with two pillow covers, printed by hand with carved teak blocks in Bagru, near Jaipur. Small shifts in the pattern are the sign of a real hand print.\n\nSize: 228 × 254 cm, 100% cotton. Care: wash separately the first time.",
    pricePaise: 1_49_900,
    imageUrl: imageFor("block-print-bedsheet"),
    stock: 12,
  },
  {
    name: "Darjeeling first flush tea, 100 g",
    description:
      "Loose-leaf black tea from the spring harvest of a single estate at 1,800 metres. Light in the cup, with a floral scent and the grape-like note Darjeeling is known for.\n\nBrew 2 g per cup for 3 minutes at 90 °C. Best without milk.",
    pricePaise: 64_900,
    imageUrl: imageFor("darjeeling-tea"),
    stock: 60,
  },
  {
    name: "Terracotta planter",
    description:
      "An 8-inch pot thrown on the wheel by potters in Khurja. Unglazed clay lets the roots breathe, so plants are harder to overwater.\n\nComes with a drainage hole and a matching saucer.",
    pricePaise: 39_900,
    imageUrl: imageFor("terracotta-planter"),
    stock: 30,
  },
  {
    name: "Kolhapuri leather sandals",
    description:
      "The classic open sandal of Kolhapur: vegetable-tanned leather, a braided strap and stitching done entirely by hand. Stiff for the first few days, then shaped to your foot.\n\nLeather sole. Keep them dry.",
    pricePaise: 1_29_900,
    imageUrl: imageFor("kolhapuri-sandals"),
    stock: 18,
  },
  {
    name: "Madhubani painting, A4",
    description:
      "An original painting from Mithila, Bihar, drawn with a bamboo pen and natural colours on handmade paper. No two are the same, so yours will differ a little from the photo.\n\nSize: A4, unframed. Sent flat between boards.",
    pricePaise: 2_49_900,
    imageUrl: imageFor("madhubani-painting"),
    stock: 5,
  },
  {
    name: "Cold-pressed coconut oil, 500 ml",
    description:
      "Pressed slowly in a wooden chekku from sun-dried copra, without heat or additives. For cooking, hair and skin.\n\n500 ml glass bottle. It turns solid below 24 °C, which is normal.",
    pricePaise: 34_900,
    imageUrl: imageFor("coconut-oil"),
    stock: 80,
  },
  {
    name: "Bamboo cutlery set",
    description:
      "Spoon, fork, knife, chopsticks and straw in a cotton pouch that fits any office bag. One set replaces hundreds of plastic ones.\n\nCare: wash by hand and rub with a drop of oil once a month.",
    pricePaise: 29_900,
    imageUrl: imageFor("bamboo-cutlery"),
    stock: 100,
  },
  {
    name: "Silk stole, Banarasi weave",
    description:
      "A black silk stole from the looms of Varanasi, with rows of small paisleys and a border in gold zari. Enough shine for a wedding, soft enough for the office.\n\nSize: 55 × 190 cm. Dry clean only.",
    pricePaise: 1_99_900,
    imageUrl: imageFor("banarasi-stole"),
    stock: 15,
  },
  {
    name: "Steel masala dabba",
    description:
      "One steel box for the seven spices you use every day, each in its own bowl. The lid closes tightly, so the cumin doesn't smell of clove.\n\nSize: 20 cm across. Dishwasher safe. The spices aren't included.",
    pricePaise: 99_900,
    imageUrl: imageFor("spice-box"),
    stock: 20,
  },
  {
    name: "Kamakshi brass lamp",
    description:
      "The Kamakshi vilakku of Tamil Nadu: one flame in front of the goddess, on a plate cast in solid brass. Traditionally the first lamp lit in a new home.\n\nHeight: 12 cm. Use with oil or ghee and a cotton wick.",
    pricePaise: 1_19_900,
    imageUrl: imageFor("brass-lamp"),
    stock: 0,
  },
  {
    name: "Eri silk handloom kurta",
    description:
      "Eri silk from Assam, spun and woven by hand and left in its natural cream colour. It feels closer to cotton than to shiny silk: cool in May, warm in December.\n\nRegular fit, side pockets. Hand wash cold or dry clean.",
    pricePaise: 2_79_900,
    imageUrl: imageFor("eri-silk-kurta"),
    stock: 22,
  },
  {
    name: "Copper water bottle, 1 litre",
    description:
      "A leak-proof bottle made from pure copper, with a smooth polished finish that darkens slowly with use.\n\nHolds 1 litre. For water only. Clean it with lemon and salt every two weeks.",
    pricePaise: 79_900,
    imageUrl: imageFor("copper-bottle"),
    stock: 35,
  },
  {
    name: "Channapatna wooden toys (set of 3)",
    description:
      "Three smiling dolls turned on a lathe in Channapatna, Karnataka's toy town, and coloured with vegetable dyes and lac. Smooth edges and round shapes for small hands.\n\nFor children from 3 years. Wipe with a damp cloth.",
    pricePaise: 59_900,
    imageUrl: imageFor("wooden-toys"),
    stock: 28,
  },
  {
    name: "Embroidered pashmina shawl",
    description:
      "Woven by hand in Srinagar from the fine undercoat of the Changthangi goat, then embroidered with flowering bushes on black. Warm enough for a Delhi winter, and light enough to forget you're wearing it.\n\nSize: 70 × 200 cm. Dry clean, and store with cedar or neem leaves.",
    pricePaise: 4_99_900,
    imageUrl: imageFor("pashmina-shawl"),
    stock: 6,
  },
  {
    name: "Alphonso mango pickle, 400 g",
    description:
      "Raw Alphonso mango from Ratnagiri, sun-cured with chilli, mustard and fenugreek in cold-pressed mustard oil. Made in small batches from a family recipe.\n\n400 g glass jar. Keeps for 12 months: use a dry spoon.",
    pricePaise: 24_900,
    imageUrl: imageFor("mango-pickle"),
    stock: 90,
  },
  {
    name: "Blue pottery flask vase",
    description:
      "A flat, flask-shaped vase in Jaipur's blue pottery, made from quartz instead of clay. The animals and flowers are painted by hand in cobalt blue.\n\nHeight: 22 cm. Wipe clean. For dried flowers or display.",
    pricePaise: 1_69_900,
    imageUrl: imageFor("blue-pottery-flask"),
    stock: 16,
  },
  {
    name: "Kalamkari cushion cover",
    description:
      "Drawn with a bamboo pen and dyed with natural colours in Srikalahasti, Andhra Pradesh. A piece of temple art for the sofa.\n\nSize: 16 × 16 inches, hidden zip. The cushion isn't included.",
    pricePaise: 39_900,
    imageUrl: imageFor("kalamkari-cushion"),
    stock: 0,
  },
  {
    name: "Organic turmeric powder, 200 g",
    description:
      "Lakadong turmeric from the Jaintia Hills of Meghalaya, known for its high curcumin and deep colour. You need about half as much as usual.\n\n200 g, stone-ground. Nothing added.",
    pricePaise: 19_900,
    imageUrl: imageFor("turmeric"),
    stock: 120,
  },
  {
    name: "Dhokra brass horse rider",
    description:
      "Cast in Bastar with the lost-wax method, a craft more than 4,000 years old. The mould is broken each time, so every rider is the only one.\n\nSolid brass, 6 inches tall.",
    pricePaise: 1_09_900,
    imageUrl: imageFor("dhokra-rider"),
    stock: 9,
  },
  {
    name: "Handmade neem soap (pack of 3)",
    description:
      "Three bars of cold-process soap with neem, tulsi and coconut oil, cured for six weeks. A clean, green scent that doesn't stay on the skin.\n\n3 × 100 g. No palm oil, no artificial colour.",
    pricePaise: 29_900,
    imageUrl: imageFor("neem-soap"),
    stock: 75,
  },
  {
    name: "Phulkari dupatta",
    description:
      'Bright silk thread and tiny mirrors, worked by hand on cotton by women in Patiala. Phulkari means "flower work", and a dupatta like this takes about two weeks.\n\nSize: 90 × 240 cm. Dry clean.',
    pricePaise: 1_59_900,
    imageUrl: imageFor("phulkari-dupatta"),
    stock: 11,
  },
  {
    name: "Cane carry basket",
    description:
      "A round basket with a tall handle, woven by hand from Assam cane. For eggs and vegetables from the market, fruit on the table or a small picnic.\n\nSize: 28 cm across. Keep it out of standing water.",
    pricePaise: 79_900,
    imageUrl: imageFor("cane-basket"),
    stock: 14,
  },
  {
    name: "Musk incense sticks, 100 g",
    description:
      "Rolled by hand in Mysuru with charcoal, natural resins and musk fragrance. A warm, slow scent for the evening.\n\n100 g, about 80 sticks. Each burns for 40 minutes.",
    pricePaise: 14_900,
    imageUrl: imageFor("musk-incense"),
    stock: 150,
  },
  {
    name: "Blue pottery vase, Raja design",
    description:
      "A round vase in Jaipur's blue pottery, with a king painted by hand on the front and vines all around. Made from quartz, glazed and fired once.\n\nHeight: 25 cm. Wipe clean.",
    pricePaise: 2_19_900,
    imageUrl: imageFor("blue-pottery-vase"),
    stock: 0,
  },
  {
    name: "Ikat cotton table runner",
    description:
      "The threads are dyed before weaving, which gives Pochampally ikat its soft, blurred edges. Handloom cotton for a table of four to six.\n\nSize: 35 × 150 cm. Machine wash cold.",
    pricePaise: 74_900,
    imageUrl: imageFor("ikat-runner"),
    stock: 19,
  },
  {
    name: "Kashmiri saffron, 1 g",
    description:
      "Mongra saffron from Pampore: only the dark red tips, with no yellow parts. A few threads soaked in warm milk colour a whole pot of kheer.\n\n1 g in a glass vial. Keep it away from light.",
    pricePaise: 54_900,
    imageUrl: imageFor("saffron"),
    stock: 40,
  },
  {
    name: "Kantha embroidered quilt",
    description:
      "Layers of soft cotton held together by thousands of tiny running stitches, the way it has been done in Bengal for generations. A lotus sits in the middle, with animals and vines around it.\n\nSize: 150 × 220 cm. Hand wash cold, or dry clean.",
    pricePaise: 2_29_900,
    imageUrl: imageFor("kantha-quilt"),
    stock: 8,
  },
  {
    name: "Madhubani tree of life, A2",
    description:
      "A large Mithila painting of a tree in autumn colours, with birds hidden in its branches. Drawn line by line with a fine nib on handmade paper.\n\nSize: A2, unframed. Sent rolled in a strong tube.",
    pricePaise: 4_49_900,
    imageUrl: imageFor("tree-of-life"),
    stock: 3,
  },
];
