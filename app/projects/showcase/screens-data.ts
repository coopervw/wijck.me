// Sample data for Quotebook's screens, from the app's seed data and never
// real clients. The components are in screens.tsx.
import type { Status } from "./app-tokens";

export const days = [
  ["SUN", 14],
  ["MON", 15],
  ["TUE", 16],
  ["WED", 17],
  ["THU", 18],
  ["FRI", 19],
  ["SAT", 20],
] as const;

export const visits: {
  name: string;
  address: string;
  time: string;
  kind: string;
  status: Status;
  note?: string;
}[] = [
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy NSW",
    time: "8:30 AM – 11:00 AM",
    kind: "Install",
    status: "Install Scheduled",
    note: "Side gate code 4821",
  },
  {
    name: "Li Tan",
    address: "14 Fitzroy St, Balgowlah NSW",
    time: "1:00 PM – 1:45 PM",
    kind: "Quote",
    status: "Quote Scheduled",
    note: "Two storey, bring the long ladder",
  },
  {
    name: "Priya Patel",
    address: "9 Garden Ct, Narrabeen NSW",
    time: "3:30 PM – 4:00 PM",
    kind: "Check Measure",
    status: "Deposit Received",
  },
];

export const line: Status[] = [
  "Quote Scheduled",
  "To Quote",
  "Quoted",
  "Accepted",
  "Deposit Pending",
  "Deposit Received",
  "Ordered",
  "Product Arrived",
  "Install Scheduled",
  "Installed",
  "Invoiced",
  "Complete",
];

export const remotes: [string, string][] = [
  ["Somfy Situo RTS 1-channel remote", "$68.70"],
  ["Somfy Situo RTS 5-channel remote", "$103.40"],
  ["Somfy TaHoma Switch hub", "$246.40"],
  ["Somfy Smoove 1 wall switch", "$62.70"],
  ["Somfy solar panel kit", "$155.10"],
];

export const jobs: { name: string; address: string; status: Status }[] = [
  { name: "James Ng", address: "12 Barrenjoey Rd, Avalon Beach NSW", status: "To Quote" },
  { name: "Priya Patel", address: "9 Garden Ct, Narrabeen NSW", status: "Deposit Received" },
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy NSW",
    status: "Install Scheduled",
  },
  { name: "Sofia Rossi", address: "22 Via Roma, Mona Vale NSW", status: "Quoted" },
  { name: "Noah Wilson", address: "77 Harbour Rd, Avalon Beach NSW", status: "Ordered" },
  { name: "Emma Clarke", address: "12 Maple Ln, Brookvale NSW", status: "Complete" },
  { name: "Derek Shaw", address: "77 Cedar Rd, Dee Why NSW", status: "Cancelled" },
  { name: "Bright Homes Pty Ltd", address: "45 Pittwater Rd, Mona Vale NSW", status: "Invoiced" },
];

export const nav = ["Quotebook", "Calendar", "Clients", "Pricing", "Settings"];
export const rows: {
  name: string;
  address: string;
  phone: string;
  total: string;
  status: Status;
}[] = [
  {
    name: "James Ng",
    address: "12 Barrenjoey Rd, Avalon Beach",
    phone: "02 9918 1001",
    total: "—",
    status: "To Quote",
  },
  {
    name: "Sofia Rossi",
    address: "22 Via Roma, Mona Vale",
    phone: "0417 987 654",
    total: "$3,480.00",
    status: "Quoted",
  },
  {
    name: "Priya Patel",
    address: "9 Garden Ct, Narrabeen",
    phone: "0422 111 222",
    total: "$5,056.00",
    status: "Deposit Received",
  },
  {
    name: "Noah Wilson",
    address: "77 Harbour Rd, Avalon Beach",
    phone: "02 9976 6655",
    total: "$1,912.50",
    status: "Ordered",
  },
  {
    name: "Coastal Interiors",
    address: "340 Pittwater Rd, Collaroy",
    phone: "02 9971 4400",
    total: "$12,640.00",
    status: "Install Scheduled",
  },
  {
    name: "Bright Homes Pty Ltd",
    address: "45 Pittwater Rd, Mona Vale",
    phone: "02 9948 2000",
    total: "$7,215.00",
    status: "Invoiced",
  },
  {
    name: "Emma Clarke",
    address: "12 Maple Ln, Brookvale",
    phone: "0414 555 666",
    total: "$1,262.42",
    status: "Complete",
  },
];
