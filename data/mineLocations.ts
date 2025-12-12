// Mine locations in Telangana for weather monitoring
import { MineLocation } from '../types/weather';

export const MINE_LOCATIONS: MineLocation[] = [
  {
    id: 'bellampalli-oc2',
    name: 'Bellampalli OC-II',
    district: 'Mancherial',
    latitude: 19.0724,
    longitude: 79.4931,
  },
  {
    id: 'godavarikhani-oc4',
    name: 'Godavarikhani OC-IV',
    district: 'Peddapalli',
    latitude: 18.7923,
    longitude: 79.4601,
  },
  {
    id: 'ramagundam-oc2',
    name: 'Ramagundam OC-II',
    district: 'Peddapalli',
    latitude: 18.7604,
    longitude: 79.4751,
  },
  {
    id: 'ramagundam-oc3',
    name: 'Ramagundam OC-III',
    district: 'Peddapalli',
    latitude: 18.7671,
    longitude: 79.4794,
  },
  {
    id: 'bhupalpally-ocp',
    name: 'Bhupalpally OCP',
    district: 'Jayashankar Bhupalpally',
    latitude: 18.4367,
    longitude: 79.8651,
  },
  {
    id: 'manuguru-ocp',
    name: 'Manuguru OCP',
    district: 'Khammam',
    latitude: 17.8983,
    longitude: 80.8264,
  },
  {
    id: 'kothagudem-ocp',
    name: 'Kothagudem Open Cast Project',
    district: 'Bhadradri Kothagudem',
    latitude: 17.5531,
    longitude: 80.6192,
  },
];

export function getMineById(id: string): MineLocation | undefined {
  return MINE_LOCATIONS.find((mine) => mine.id === id);
}

export function getMineByName(name: string): MineLocation | undefined {
  return MINE_LOCATIONS.find((mine) => mine.name === name);
}
