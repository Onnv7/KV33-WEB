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

import { MultiSelectOption } from '../../../../components/ui/multi-select';
import { industryService } from '../../../features/industry/industry.service';
import { IndustryFieldType } from '../../../features/facility/types/facility.type';

type AppDataContextValue = {
  industryData: IndustryFieldType[];

  // Danh sách lĩnh vực
  fieldOptions: MultiSelectOption<string>[];

  // Danh sách tất cả ngành nghề
  industryOptions: MultiSelectOption<string>[];

  industryLoading: boolean;
  industryError: string | null;

  refreshIndustryList: () => Promise<void>;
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

  // Load danh sách ngành nghề
  const refreshIndustryList = useCallback(async () => {
    try {
      setIndustryLoading(true);
      setIndustryError(null);

      const industryList = await industryService.getIndustryList();
      console.log('🚀 ~ AppDataProvider ~ industryList:', industryList);

      setIndustryFieldData(industryList);
    } catch (error) {
      console.error('Lỗi khi tải danh sách ngành nghề:', error);

      setIndustryError('Không thể tải danh sách ngành nghề.');
    } finally {
      setIndustryLoading(false);
    }
  }, []);

  // Chỉ gọi API khi Provider được khởi tạo
  useEffect(() => {
    void refreshIndustryList();
  }, [refreshIndustryList]);

  // Tạo danh sách lĩnh vực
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

  // Tạo danh sách tất cả ngành nghề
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
      refreshIndustryList,
    }),
    [
      industryFieldData,
      fieldOptions,
      industryOptions,
      industryLoading,
      industryError,
      refreshIndustryList,
    ],
  );

  return (
    <AppDataContext.Provider value={contextValue}>
      {children}
    </AppDataContext.Provider>
  );
}

// Hook lấy toàn bộ AppData
export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error('useAppData phải được sử dụng bên trong AppDataProvider');
  }

  return context;
}

// Hook lấy danh sách lĩnh vực
export function useFieldOptions(): MultiSelectOption<string>[] {
  const { fieldOptions } = useAppData();

  return fieldOptions;
}

// Hook lấy danh sách ngành nghề theo lĩnh vực được chọn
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
