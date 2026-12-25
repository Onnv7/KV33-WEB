'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { MultiSelectOption } from '@/shared/ui/multi-select';
import { industryService } from '@/features/industry/industry.service';
import { IndustryFieldType } from '@/features/industry/types/industry.types';

type AppDataContextValue = {
  industryData: IndustryFieldType[];

  fieldOptions: MultiSelectOption<string>[];

  industryOptions: MultiSelectOption<string>[];

  industryLoading: boolean;
  industryError: string | null;
};

const AppDataContext = createContext<AppDataContextValue | undefined>(
  undefined,
);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [industryFieldData, setIndustryFieldData] = useState<
    IndustryFieldType[]
  >([]);
  const [industryLoading, setIndustryLoading] = useState(true);
  const [industryError, setIndustryError] = useState<string | null>(null);

  const loadIndustryList = useCallback(
    () =>
      industryService
        .getIndustryList()
        .then(setIndustryFieldData)
        .catch((error: unknown) => {
          console.error('Lỗi khi tải danh sách ngành nghề:', error);

          setIndustryError('Không thể tải danh sách ngành nghề.');
        })
        .finally(() => setIndustryLoading(false)),
    [],
  );

  // Fetch the industry list on mount.
  useEffect(() => {
    void loadIndustryList();
  }, [loadIndustryList]);

  const fieldOptions = useMemo<MultiSelectOption<string>[]>(() => {
    const fieldMap = new Map<string, MultiSelectOption<string>>();

    industryFieldData.forEach((item) => {
      if (!item.field?.id) return;

      fieldMap.set(item.field.id, {
        label: item.field.name,
        value: item.field.id,
      });
    });

    return Array.from(fieldMap.values());
  }, [industryFieldData]);

  const industryOptions = useMemo<MultiSelectOption<string>[]>(() => {
    const industryMap = new Map<string, MultiSelectOption<string>>();

    industryFieldData.forEach((field) => {
      field.industries.forEach((item) => {
        industryMap.set(item.id, {
          label: item.name,
          value: item.id,
        });
      });
    });

    return Array.from(industryMap.values());
  }, [industryFieldData]);

  const contextValue = useMemo<AppDataContextValue>(
    () => ({
      industryData: industryFieldData,
      fieldOptions,
      industryOptions,
      industryLoading,
      industryError,
    }),
    [
      industryFieldData,
      fieldOptions,
      industryOptions,
      industryLoading,
      industryError,
    ],
  );

  return (
    <AppDataContext.Provider value={contextValue}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error('useAppData phải được sử dụng bên trong AppDataProvider');
  }

  return context;
}

export function useIndustryOptions(
  fieldFilters: string[] = [],
): MultiSelectOption<string>[] {
  const { industryData } = useAppData();

  const industryOptions = useMemo(() => {
    if (!industryFiltersValid(fieldFilters) || !industryData.length) {
      return [];
    }

    const selectedFieldIds = new Set(fieldFilters);
    const industryMap = new Map<string, MultiSelectOption<string>>();

    industryData.forEach((industry) => {
      if (!industry.field?.id || !selectedFieldIds.has(industry.field.id)) {
        return;
      }

      industry.industries.forEach((item) => {
        industryMap.set(item.id, {
          label: item.name,
          value: item.id,
        });
      });
    });

    return Array.from(industryMap.values());
  }, [fieldFilters, industryData]);

  return industryOptions;
}

function industryFiltersValid(fieldFilters: string[]) {
  return fieldFilters.length > 0;
}
