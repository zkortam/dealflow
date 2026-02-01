export interface City {
  name: string;
  state?: string;
  country: string;
}

export const CITIES: City[] = [
  { name: "San Francisco", state: "CA", country: "US" },
  { name: "New York", state: "NY", country: "US" },
  { name: "Los Angeles", state: "CA", country: "US" },
  { name: "Chicago", state: "IL", country: "US" },
  { name: "Seattle", state: "WA", country: "US" },
  { name: "Austin", state: "TX", country: "US" },
  { name: "Denver", state: "CO", country: "US" },
  { name: "Boston", state: "MA", country: "US" },
  { name: "Miami", state: "FL", country: "US" },
  { name: "Portland", state: "OR", country: "US" },
  { name: "Mountain View", state: "CA", country: "US" },
  { name: "San Jose", state: "CA", country: "US" },
  { name: "Palo Alto", state: "CA", country: "US" },
  { name: "Menlo Park", state: "CA", country: "US" },
  { name: "Cupertino", state: "CA", country: "US" },
  { name: "Sunnyvale", state: "CA", country: "US" },
  { name: "Redmond", state: "WA", country: "US" },
  { name: "San Diego", state: "CA", country: "US" },
  { name: "Atlanta", state: "GA", country: "US" },
  { name: "Dallas", state: "TX", country: "US" },
  { name: "Houston", state: "TX", country: "US" },
  { name: "Phoenix", state: "AZ", country: "US" },
  { name: "Philadelphia", state: "PA", country: "US" },
  { name: "Washington", state: "DC", country: "US" },
  { name: "Minneapolis", state: "MN", country: "US" },
  { name: "Nashville", state: "TN", country: "US" },
  { name: "Charlotte", state: "NC", country: "US" },
  { name: "Raleigh", state: "NC", country: "US" },
  { name: "Salt Lake City", state: "UT", country: "US" },
  { name: "Pittsburgh", state: "PA", country: "US" },
  { name: "Columbus", state: "OH", country: "US" },
  { name: "Indianapolis", state: "IN", country: "US" },
  { name: "Kansas City", state: "MO", country: "US" },
  { name: "Detroit", state: "MI", country: "US" },
  { name: "Tampa", state: "FL", country: "US" },
  { name: "Orlando", state: "FL", country: "US" },
  { name: "Las Vegas", state: "NV", country: "US" },
  { name: "Brooklyn", state: "NY", country: "US" },
  { name: "Oakland", state: "CA", country: "US" },
  { name: "Mission District", state: "CA", country: "US" },
  { name: "SoMa", state: "CA", country: "US" },
  { name: "Marina District", state: "CA", country: "US" },
  { name: "Nob Hill", state: "CA", country: "US" },
  { name: "Williamsburg", state: "NY", country: "US" },
  { name: "Manhattan", state: "NY", country: "US" },
  { name: "Toronto", country: "Canada" },
  { name: "Vancouver", country: "Canada" },
  { name: "London", country: "UK" },
  { name: "Berlin", country: "Germany" },
  { name: "Remote", country: "" },
];

export function searchCities(query: string): City[] {
  if (!query || query.length < 1) return [];
  const q = query.toLowerCase().trim();
  return CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.state && c.state.toLowerCase().includes(q)) ||
      c.country.toLowerCase().includes(q)
  ).slice(0, 8);
}

export function formatCity(city: City): string {
  if (city.state) return `${city.name}, ${city.state}`;
  if (city.country) return `${city.name}, ${city.country}`;
  return city.name;
}
