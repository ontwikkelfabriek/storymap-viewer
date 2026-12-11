export type MenuItem = {
  label: string;
  url?: string;
};

export type MenuSection = {
  label: string;
  category: string;
  items: MenuItem[];
};

export const MENU_CONFIGS: Record<string, MenuSection[]> = {
  "urban-rural-gradient": [
    {
      label: "The urban-rural gradient",
      category: "Landscapes in global perspective",
      items: [
        {
          label: "From Polders to Ports: The Urban-Rural Gradient of the Wadden Sea",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&header=false&tag=A",
        },
        {
          label: "Where the City Meets the Sea: A Journey Across Wadden Landscapes",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9?tag=B",
        },
        {
          label: "Tidal Transitions: Mapping Nature in the Wadden Sea’s Built Environment",
          url: "https://storymaps.arcgis.com/stories/8ca819ec14c74ed4bda8876aae98285e#ref-n-DJwUfZ?header&play=true&speed=slow&tag=C",
        },
        {
          label: "Echoes of the Coast: Comparing Rural and Urban Wadden Sea Environments",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0",
        },
      ],
    },
  ],
  "landscapes-in-global-perspective": [
    {
      label: "The urban-rural gradient",
      category: "Landscapes in global perspective",
      items: [
        {
          label: "From Polders to Ports: The Urban-Rural Gradient of the Wadden Sea",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?tag=E",
        },
        {
          label: "Where the City Meets the Sea: A Journey Across Wadden Landscapes",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9?tag=F",
        },
        {
          label: "Tidal Transitions: Mapping Nature in the Wadden Sea’s Built Environment",
          url: "https://storymaps.arcgis.com/stories/8ca819ec14c74ed4bda8876aae98285e#ref-n-DJwUfZ?header&play=true&speed=slow&tag=G",
        },
      ],
    },
    {
      label: "Land use & land cover",
      category: "",
      items: [
        {
          label: "Polders, Ports, and Protection: Mapping Human Footprints on the Wadden Coast",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&tag=A",
        },
        {
          label: "The Reclaimed Horizon: Comparing Rural Marshes and Urbanized Estuaries",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9",
        },
      ],
    },
    {
      label: "Protected areas & designations",
      category: "",
      items: [
        {
          label: "Beyond the Border: Managing the Wadden Sea as a Transnational World Heritage",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&tag=I",
        },
        {
          label: "Buffer Zones and Boundaries: Navigating Protection Along the Urban-Rural Fringe",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9?tag=J",
        },
        {
          label: "The Multi-Layered Coast: Comparing Ramsar, Natura 2000, and National Park Status",
          url: "https://storymaps.arcgis.com/stories/8ca819ec14c74ed4bda8876aae98285e#ref-n-DJwUfZ?header&play=true&speed=slow&tag=K",
        },
      ],
    },
    {
      label: "Biodiversity quality",
      category: "",
      items: [
        {
          label: "Pulse of the Mudflats: Tracking Biodiversity Quality from Port to Pasture",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&tag=M",
        },
      ],
    },
  ],
  alternate: [
    {
      label: "Drenthe",
      category: "Region",
      items: [
        {
          label: "35 years management of the national park Drentsche Aa",
          url: "https://storymaps.arcgis.com/collections/048ba826f36e4861981ca63afd714da9?item=1",
        },
        {
          label: "The Drentsche Aa: Fertilization via surface water (1/2)",
          url: "https://storymaps.arcgis.com/collections/048ba826f36e4861981ca63afd714da9?item=2",
        },
        {
          label: "The Drentsche Aa: Fertilization via surface water (2/2)",
          url: "https://storymaps.arcgis.com/collections/048ba826f36e4861981ca63afd714da9?item=3",
        },
        {
          label: "The Drentsche Aa: Hotspot biodiversity under pressure",
          url: "https://storymaps.arcgis.com/collections/048ba826f36e4861981ca63afd714da9?item=4",
        },
      ],
    },
    {
      label: "Featured",
      category: "Special",
      items: [
        {
          label: "Serengeti Squeeze",
          url: "https://storymaps.arcgis.com/stories/67af8b7552134a04abd04f12e992e8e0",
        },
      ],
    },
  ],
  vuurtoren: [
    {
      label: "Vuurtorens",
      category: "Topic",
      items: [
        {
          label: "Vuurtorens geschiedenis per eiland",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow",
        },
        {
          label: "Ontwerpen van vuurtorens in de 18de eeuw",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&foo=bar",
        },
      ],
    },
  ],
  wadlopen: [
    {
      label: "Wadlopen",
      category: "Activity",
      items: [
        {
          label: "Wadlopen met schoenen",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow",
        },
        {
          label: "Wadlopen op blote voeten",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&foo=bar",
        },
      ],
    },
  ],
  mobiliteit: [
    {
      label: "Mobiliteit",
      category: "Theme",
      items: [
        {
          label: "Het mobiliteitssysteem in de Wadden 'loopt vast' 1/2",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow",
        },
        {
          label: "Het mobiliteitssysteem in de Wadden 'loopt vast' 2/2",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/9347d1c4d9a149388d5506498363f0b0?header&play=true&speed=slow&foo=bar",
        },
      ],
    },
  ],
  grasduinen: [
    {
      label: "Grasduinen",
      category: "Topic",
      items: [
        {
          label: "Grasduinen op schier",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9",
        },
        {
          label: "Grasduinen op texel",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9?foo=bar",
        },
      ],
    },
  ],
  dredging: [
    {
      label: "Dredging",
      category: "Topic",
      items: [
        {
          label: "Dredging Holwert",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9",
        },
        {
          label: "Dredging Sauwerd",
          url: "https://geo.rug.nl/portal/apps/storymaps/stories/cb611b3499a44202bc8ef85ddd0820f9?foo=bar",
        },
      ],
    },
  ],
};
