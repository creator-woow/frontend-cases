'use client';

import { useEffect, useState } from 'react';

import { City, createCity, createFleet, Fleet } from 'entities/vehicle';
import { Nullable } from 'shared/types';

interface FleetData {
  city: City;
  fleet: Fleet;
}

export const useFleet = (count: number) => {
  const [data, setData] = useState<Nullable<FleetData>>(null);

  useEffect(() => {
    const city = createCity();

    setData({ city, fleet: createFleet(city, count) });
  }, [count]);

  return data;
};
