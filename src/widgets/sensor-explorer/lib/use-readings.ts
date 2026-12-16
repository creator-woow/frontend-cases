'use client';

import { useEffect, useState } from 'react';

import {
  findSensorEvents,
  generateReadings,
  SensorEvent,
} from 'entities/sensor';
import { Nullable } from 'shared/types';

interface ReadingsData {
  readings: Float32Array;
  events: SensorEvent[];
}

export const useReadings = () => {
  const [data, setData] = useState<Nullable<ReadingsData>>(null);

  useEffect(() => {
    const readings = generateReadings();

    setData({ readings, events: findSensorEvents(readings) });
  }, []);

  return data;
};
