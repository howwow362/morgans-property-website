// Local SEO town landing pages for /areas and /areas/[town].
// Coverage wording rule: always "20-mile radius covering Nottinghamshire and Derbyshire" (never "a" before it).

export interface AreaTown {
  slug: string;
  name: string;
  postcode: string;
  county: "Nottinghamshire" | "Derbyshire";
  homeBase?: boolean;
  tagline: string;
  intro: string;
  nearby: string[];
  links: string;
  propertyMix: string;
  sellers: string;
  landlords: string;
  faqs: { q: string; a: string }[];
  nearbyTowns: string[];
  image: string;
}

const IMG = {
  detached: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  semi: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80",
  cottage: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
  family: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
  bungalow: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=80",
  modern: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
  detached2: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
};

export const COVERAGE_TEXT = "20-mile radius covering Nottinghamshire and Derbyshire";
export const OPENING_HOURS = "Monday to Friday 9am – 5pm, Saturday 9am – 12pm";
export const PHONE = "07523 402437";
export const EMAIL = "stevenmorgan2024@outlook.com";
export const SITE_URL = "https://morganssales.co.uk";

export const AREA_TOWNS: AreaTown[] = [
  {
    slug: "selston",
    name: "Selston",
    postcode: "NG16",
    county: "Nottinghamshire",
    homeBase: true,
    tagline: "Our home base, with quick M1 access and a strong family housing market",
    intro:
      "Selston (NG16) is where Morgan's Property is based, so we know the village and its neighbouring communities well. Sitting between Nottingham, Mansfield and the Derbyshire border, Selston combines a semi-rural feel with fast access to Junctions 27 and 28 of the M1, which keeps it popular with families and commuters.",
    nearby: ["Underwood", "Jacksdale", "Bagthorpe", "Westwood", "Brinsley", "Annesley Woodhouse"],
    links:
      "Drivers reach the M1 at Junctions 27 and 28 within minutes, with the A608 and A611 linking towards Mansfield, Kirkby-in-Ashfield and Hucknall. Regular buses connect Selston with Alfreton, Eastwood and Nottingham.",
    propertyMix:
      "Traditional terraces, 1930s and post-war semis, modern detached estates and rural cottages on the village edges.",
    sellers:
      "If you are thinking of selling in Selston, we start with a free, no-obligation valuation based on recent local sales and current buyer demand. We handle professional photography, marketing on the major portals, accompanied viewings and sales progression right through to completion.",
    landlords:
      "Selston and the surrounding villages attract tenants who want space and easy motorway access. We can help with a rental valuation, tenant finding, referencing and ongoing support, so you can decide how hands-on you want to be.",
    faqs: [
      {
        q: "How much is my house worth in Selston?",
        a: "Every home is different, so the best starting point is a free valuation. Request one online in about a minute, or call us on 07523 402437 to arrange a visit.",
      },
      {
        q: "Do you cover the villages around Selston?",
        a: "Yes. As well as Selston itself we cover Underwood, Jacksdale, Bagthorpe, Westwood, Brinsley and the wider area across 20-mile radius covering Nottinghamshire and Derbyshire.",
      },
    ],
    nearbyTowns: ["eastwood", "alfreton", "hucknall", "heanor"],
    image: IMG.detached,
  },
  {
    slug: "eastwood",
    name: "Eastwood",
    postcode: "NG16",
    county: "Nottinghamshire",
    tagline: "A lively market town on the Nottinghamshire and Derbyshire border",
    intro:
      "Eastwood (NG16) is a busy market town on the Nottinghamshire and Derbyshire border, best known as the birthplace of D. H. Lawrence. With a lively high street, supermarkets, parks and the A610 running straight towards Nottingham, it is a popular choice for first-time buyers, families and buy-to-let landlords.",
    nearby: ["Brinsley", "Newthorpe", "Giltbrook", "Kimberley", "Moorgreen", "Awsworth"],
    links:
      "The A610 gives a direct route into Nottingham and out to the M1 at Junction 26, while Giltbrook Retail Park and regular buses make day-to-day travel straightforward.",
    propertyMix:
      "Victorian terraces, semi-detached family homes, bungalows and modern townhouses and estates.",
    sellers:
      "Selling in Eastwood? We will give you an honest, free valuation with no obligation, explain what buyers are looking for locally, and market your home to the widest possible audience. You can follow progress through our online seller dashboard.",
    landlords:
      "Eastwood's affordability and transport links make it a steady rental market for tenants working in Nottingham and Derby. We offer rental valuations, tenant find and referencing, and can advise on the certificates and paperwork landlords need.",
    faqs: [
      {
        q: "Can I get a free valuation in Eastwood?",
        a: "Yes. Our valuation is free and comes with no obligation. Use the online valuation form or call 07523 402437.",
      },
      {
        q: "Do you let properties in Eastwood?",
        a: "Yes, we help landlords in Eastwood with rental valuations, finding tenants and referencing. Call us or email stevenmorgan2024@outlook.com to talk it through.",
      },
    ],
    nearbyTowns: ["selston", "heanor", "hucknall", "ripley"],
    image: IMG.semi,
  },
  {
    slug: "heanor",
    name: "Heanor",
    postcode: "DE75",
    county: "Derbyshire",
    tagline: "An affordable Amber Valley market town beside Shipley Country Park",
    intro:
      "Heanor (DE75) sits just over the county border in Amber Valley, Derbyshire. It is valued for approachable property prices, a friendly town centre and doorstep access to the parkland of Shipley Country Park, and it is within easy reach of both Derby and Nottingham.",
    nearby: ["Loscoe", "Langley Mill", "Marlpool", "Codnor", "Aldercar", "Shipley"],
    links:
      "Heanor has good road links to the A38 and the M1, with bus services to Derby, Nottingham, Ripley and Alfreton. Langley Mill nearby also has a railway station on the Erewash Valley line.",
    propertyMix:
      "Period cottages, bay-fronted semis, terraced homes and modern family developments.",
    sellers:
      "If you are selling in Heanor, Loscoe, Langley Mill or nearby, we will provide a free, no-obligation valuation and a clear marketing plan. Our local knowledge of the Derbyshire border helps us price accurately and attract the right buyers.",
    landlords:
      "Heanor's value for money appeals to tenants looking for more space for their money. We can value your rental, find and reference tenants, and help you keep on top of landlord responsibilities.",
    faqs: [
      {
        q: "How do I arrange a valuation in Heanor?",
        a: "Request a free valuation online or call 07523 402437. There is no obligation to go ahead.",
      },
      {
        q: "Which areas near Heanor do you cover?",
        a: "We cover Heanor, Loscoe, Langley Mill, Marlpool, Codnor, Aldercar and Shipley, as part of 20-mile radius covering Nottinghamshire and Derbyshire.",
      },
    ],
    nearbyTowns: ["ripley", "eastwood", "selston", "alfreton"],
    image: IMG.cottage,
  },
  {
    slug: "alfreton",
    name: "Alfreton",
    postcode: "DE55",
    county: "Derbyshire",
    tagline: "A well-connected rail and A38 hub close to the M1",
    intro:
      "Alfreton (DE55) is a Derbyshire market town with its own mainline railway station and direct access to the A38 and Junction 28 of the M1. Those connections make it attractive to commuters, families and landlords looking for reliable rental demand.",
    nearby: ["Somercotes", "Swanwick", "Ironville", "Riddings", "Leabrooks", "Oakerthorpe"],
    links:
      "Alfreton station has services towards Nottingham, Derby, Sheffield and beyond, and the M1 at Junction 28 is only a few minutes away. The town is also a gateway towards the Derbyshire countryside.",
    propertyMix:
      "Character stone and brick terraces, spacious semis and detached family homes.",
    sellers:
      "Thinking of selling in Alfreton? Start with a free, no-obligation valuation. We will talk you through recent local sales, recommend a realistic asking price and market your home professionally online and locally.",
    landlords:
      "With rail and motorway links on the doorstep, Alfreton has steady interest from tenants who commute. We offer rental valuations, tenant finding and referencing, with clear communication throughout.",
    faqs: [
      {
        q: "Is a valuation in Alfreton free?",
        a: "Yes. Valuations are free and without obligation, whether you are selling or letting.",
      },
      {
        q: "Do you cover Somercotes and Swanwick?",
        a: "Yes, we cover Alfreton and nearby Somercotes, Swanwick, Ironville, Riddings and Leabrooks.",
      },
    ],
    nearbyTowns: ["ripley", "selston", "mansfield", "heanor"],
    image: IMG.family,
  },
  {
    slug: "hucknall",
    name: "Hucknall",
    postcode: "NG15",
    county: "Nottinghamshire",
    tagline: "A tram and rail-connected town north of Nottingham",
    intro:
      "Hucknall (NG15) is one of the most sought-after commuter towns north of Nottingham, with NET tram and rail connections into the city, a busy town centre and market, and a wide choice of homes. It is popular with first-time buyers, families and downsizers alike.",
    nearby: ["Linby", "Papplewick", "Bestwood Village", "Annesley", "Bulwell", "Newstead"],
    links:
      "The tram and Robin Hood Line trains run into Nottingham city centre, and the M1 at Junction 27 is around ten minutes away by car.",
    propertyMix:
      "Detached bungalows, Victorian villas, semis and modern family estates.",
    sellers:
      "If you are selling in Hucknall, we will give you a free, no-obligation valuation and advice on presenting your home to buyers. Our marketing and accompanied viewings are designed to get you the best result with as little stress as possible.",
    landlords:
      "Hucknall's tram and train links keep rental demand healthy from tenants who work in Nottingham. We can provide a rental valuation, find and reference tenants and support you as a landlord.",
    faqs: [
      {
        q: "Can you value my Hucknall home?",
        a: "Yes. Request a free valuation online or call 07523 402437 to book a visit.",
      },
      {
        q: "Do you help landlords in Hucknall?",
        a: "Yes, we help landlords in Hucknall with rental valuations, tenant find and referencing.",
      },
    ],
    nearbyTowns: ["selston", "eastwood", "mansfield", "alfreton"],
    image: IMG.bungalow,
  },
  {
    slug: "ripley",
    name: "Ripley",
    postcode: "DE5",
    county: "Derbyshire",
    tagline: "An Amber Valley market town with a traditional town centre",
    intro:
      "Ripley (DE5) is a traditional market town in Amber Valley, Derbyshire, with an independent town centre, a popular market and green spaces such as Ripley Green. It offers good value housing and easy access to the A38, Derby, Alfreton and the M1.",
    nearby: ["Codnor", "Waingroves", "Butterley", "Heage", "Pentrich", "Swanwick"],
    links:
      "Ripley sits close to the A38, giving quick routes to Derby and the M1 at Junction 28, with bus links to Derby, Alfreton, Heanor and Nottingham.",
    propertyMix:
      "Stone and brick terraces, semis, bungalows and detached family homes, plus newer developments.",
    sellers:
      "Selling in Ripley? We offer a free, no-obligation valuation and straightforward advice on pricing and presentation. We market your property widely and keep you updated at every stage of the sale.",
    landlords:
      "Ripley appeals to tenants who want a friendly town with good road links to Derby and beyond. We help landlords with rental valuations, tenant finding and referencing.",
    faqs: [
      {
        q: "How much could my Ripley property sell or rent for?",
        a: "Ask us for a free valuation. We will look at recent local sales and rentals and give you an honest figure with no obligation.",
      },
      {
        q: "Do you cover villages around Ripley?",
        a: "Yes, including Codnor, Waingroves, Butterley, Heage and Pentrich.",
      },
    ],
    nearbyTowns: ["heanor", "alfreton", "selston", "eastwood"],
    image: IMG.modern,
  },
  {
    slug: "mansfield",
    name: "Mansfield",
    postcode: "NG18/NG19",
    county: "Nottinghamshire",
    tagline: "A major Nottinghamshire town with strong sales and rental demand",
    intro:
      "Mansfield (NG18 and NG19) is one of the largest towns in Nottinghamshire, with a busy town centre, markets, shopping and good links across the county. Its mix of housing and affordability makes it popular with buyers, and it has a large and active rental market.",
    nearby: ["Mansfield Woodhouse", "Forest Town", "Ladybrook", "Oak Tree", "Rainworth", "Clipstone"],
    links:
      "Mansfield station is on the Robin Hood Line to Nottingham, and the A617, A60 and MARR route link the town to the M1 and the surrounding area. It is also close to Sherwood Forest.",
    propertyMix:
      "Terraced homes, semis, bungalows, detached houses and modern estates across the town and its suburbs.",
    sellers:
      "If you are selling in Mansfield, we will provide a free, no-obligation valuation and a tailored marketing plan. We will keep you informed from listing to completion through our seller dashboard.",
    landlords:
      "Mansfield has strong tenant demand from local workers, families and people commuting to Nottingham. We can value your rental property, find and reference tenants, and advise on landlord compliance.",
    faqs: [
      {
        q: "Do you cover Mansfield Woodhouse and Forest Town?",
        a: "Yes, we cover Mansfield, Mansfield Woodhouse, Forest Town and the surrounding areas.",
      },
      {
        q: "Can I get a free valuation in Mansfield?",
        a: "Yes. Our valuations are free and come with no obligation. Use our online form or call 07523 402437.",
      },
    ],
    nearbyTowns: ["hucknall", "selston", "alfreton", "eastwood"],
    image: IMG.detached2,
  },
];

export function getAreaTown(slug: string): AreaTown | undefined {
  return AREA_TOWNS.find((t) => t.slug === slug);
}
