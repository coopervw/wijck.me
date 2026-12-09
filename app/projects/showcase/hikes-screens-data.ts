// Sample data for the Hikes screens: the walk's three days, the list's hikes
// and the map's pins. The components are in hikes-screens.tsx.
import { waypoints } from "./topo-track";

export const list = [
  {
    name: "Mt Solitary + Kedumba Valley",
    park: "Blue Mountains NP",
    km: 29.5,
    days: 3,
    fit: 3,
  },
  { name: "Six Foot Track", park: "Blue Mountains NP", km: 44.9, days: 3, fit: 3 },
  { name: "Coast Track", park: "Royal NP", km: 27.6, days: 2, fit: 3 },
  { name: "Wog Wog to Monolith Valley", park: "Morton NP", km: 46.9, days: 3, fit: 3 },
  {
    name: "Kanangra Walls to the Kowmung",
    park: "Kanangra-Boyd NP",
    km: 21.5,
    days: 3,
    fit: 3,
  },
  {
    name: "Dead Horse Gap to Cowombat Flat",
    park: "Kosciuszko NP",
    km: 88.8,
    days: 5,
    fit: 3,
  },
  {
    name: "Blue Gum Forest base camp",
    park: "Blue Mountains NP",
    km: 14.4,
    days: 3,
    fit: 3,
  },
  { name: "Barrington Tops", park: "Barrington Tops NP", km: 35.3, days: 3, fit: 3 },
  { name: "Warrumbungles", park: "Warrumbungle NP", km: 24.3, days: 3, fit: 3 },
  { name: "Light to Light", park: "Beowa NP", km: 31, days: 3, fit: 3 },
  { name: "Nadgee", park: "Nadgee NR", km: 56.4, days: 4, fit: 3 },
];

export const days = [
  { day: "Fri", title: "Kedumba gate → river camp", km: 9, up: 120, down: 700 },
  { day: "Sat", title: "Solitary Pass → summit", km: 12, up: 760, down: 760, daypack: true },
  { day: "Sun", title: "Back up Kedumba Pass", km: 9, up: 700, down: 120 },
];

// The walk's own points, labelled on the map as the web app does.
export const pins = [
  { name: "Kedumba Valley Rd gate", at: waypoints.gate, dx: -40, anchor: "end" },
  { name: "Kedumba River Crossing", at: waypoints.camp, dx: -40, anchor: "end" },
  { name: "Mount Solitary", at: waypoints.summit, dx: 40, anchor: "start" },
] as const;
