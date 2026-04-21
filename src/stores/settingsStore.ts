import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OdometerUnit, VolumeUnit } from '@/features/vehicles/schema';

interface SettingsState {
  defaultOdometerUnit: OdometerUnit;
  defaultVolumeUnit: VolumeUnit;
  defaultCurrency: string;
  activeVehicleId: string | null;
  setDefaultOdometerUnit: (unit: OdometerUnit) => void;
  setDefaultVolumeUnit: (unit: VolumeUnit) => void;
  setDefaultCurrency: (currency: string) => void;
  setActiveVehicleId: (id: string | null) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      defaultOdometerUnit: 'km',
      defaultVolumeUnit: 'L',
      defaultCurrency: 'AUD',
      activeVehicleId: null,
      setDefaultOdometerUnit: (unit) => set({ defaultOdometerUnit: unit }),
      setDefaultVolumeUnit: (unit) => set({ defaultVolumeUnit: unit }),
      setDefaultCurrency: (currency) => set({ defaultCurrency: currency }),
      setActiveVehicleId: (id) => set({ activeVehicleId: id }),
    }),
    {
      name: 'pika-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
