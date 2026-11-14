'use client';

import { Search, ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';
import DropList from '../../../../../components/ui/drop-list';
import { DataTable } from '../../../../../components/ui/data-table';
import { MultiSelect } from '../../../../../components/ui/multi-select';
import {
  BatchStatus,
  FacilityRecordStatus,
  OwnerType,
  FireSafetyApprovalStatus,
  FacilityClassification,
} from '../../../../../lib/constant/enum.constant';
import { useToast } from '../../../../../lib/hooks/useContext/toast/use-toast';
import { batchService } from '../../../../../lib/features/batch/batch.service';
import { facilityService } from '../../../../../lib/features/facility/facility.service';
import { BatchType } from '../../../../../lib/features/batch/types/batch.types';
import { FacilityInRowType } from '../../../../../lib/features/facility/types/facility.type';
import { FacilityStatisticsComponent } from '../_component/statistics/statistics-component';

import useFacilityFilter from '../_hooks/useFacilityFilter';
import useFacilityPaging from '../_hooks/useFacilityPaging';
import {
  getAllFacilityColumns,
  getMyFacilityColumns,
} from '../_constant/facility-config';
import { ViewFacilityModal } from './_component/view-facility-modal';

export default function FacilityPage() {
  // ======================================================
  // STATE
  // ======================================================
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [batches, setBatches] = useState<BatchType[]>([]);
  const [facilities, setFacilities] = useState<FacilityInRowType[]>([]);

  const [selectedBatchId, setSelectedBatchId] = useState<string>();
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedFacilityId, setSelectedFacilityId] = useState('');

  const {
    search,
    setSearch,
    handleSearchAll,

    // Options
    statusOptions,
    ownerTypeOptions,
    approvalOptions,
    classificationOptions,
    insuranceOptions,
    fieldOptions,
    industryOptions,

    // Giá trị được chọn
    statusFilter,
    setStatusFilter,
    ownerTypeFilter,
    setOwnerTypeFilter,
    approvalFilters,
    setApprovalFilters,
    classificationFilters,
    setClassificationFilters,
    insuranceFilters,
    setInsuranceFilters,

    // Field và Industry giữ nguyên
    fieldFilters,
    setFieldFilters,
    industryFilters,
    setIndustryFilters,
    industryData,

    handleSearchChange,
    resetFilters,
  } = useFacilityFilter();
  const {
    handlePageChange,
    handlePageSizeChange,
    page,
    pageSize,
    setPage,
    setPageSize,
    totalItems,
    setTotalItems,
  } = useFacilityPaging();

  const toast = useToast();

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const batchList = await batchService.getAllBatchList();

        setBatches(batchList);

        const batchOpened = batchList.find(
          (batch) => batch.status === BatchStatus.OPEN,
        );

        if (batchOpened) {
          setSelectedBatchId(batchOpened.id);
        }
      } catch (error) {
        console.error('Lỗi khi lấy danh sách đợt:', error);
      }
    };

    fetchBatches();
  }, []);

  useEffect(() => {
    if (!selectedBatchId) return;

    const fetchFacilities = async () => {
      const data = await facilityService.getAllFacilityList({
        page: page,
        pageSize: pageSize,
        batchId: selectedBatchId,
      });

      setFacilities(data.facilityList);
      setTotalItems(data.totalItems);
    };

    fetchFacilities();
    if (industryData) {
    }
  }, [selectedBatchId, page, pageSize]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-foreground text-2xl font-bold tracking-tight">
            Quản lý cơ sở
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Quản lý thông tin và tình trạng phòng cháy chữa cháy của các cơ sở.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <FacilityStatisticsComponent batchId={selectedBatchId ?? ''} />

      {/* SEARCH & FILTER */}
      <div className="border-border bg-card space-y-4 rounded-xl border p-4">
        {/* HÀNG 1: ĐỢT, TÌM KIẾM, TRẠNG THÁI */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <DropList
            value={selectedBatchId || ''}
            onChange={(value) => {
              setSelectedBatchId(value);
              setPage(1);
            }}
            placeholder="Chọn đợt"
            className="w-full shrink-0 lg:w-56"
            options={batches.map((batch) => ({
              label: batch.name,
              value: String(batch.id),
            }))}
          />

          <div className="relative flex-1">
            <Search
              size={18}
              className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Tìm theo tên cơ sở, mã PC07, địa chỉ..."
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/10 h-10 w-full rounded-lg border pr-4 pl-10 text-sm transition outline-none focus:ring-2"
            />
          </div>

          <MultiSelect<FacilityRecordStatus>
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
            placeholder="Chọn trạng thái"
          />
          <MultiSelect<OwnerType>
            value={ownerTypeFilter}
            onChange={setOwnerTypeFilter}
            options={ownerTypeOptions}
            placeholder="Chọn loại cơ sở"
          />

          <button
            type="button"
            onClick={() => setIsFilterExpanded((prev) => !prev)}
            className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition"
            title={isFilterExpanded ? 'Thu gọn bộ lọc' : 'Mở rộng bộ lọc'}
          >
            {isFilterExpanded ? (
              <>
                <ChevronUp size={16} />
                Thu gọn
              </>
            ) : (
              <>
                <ChevronDown size={16} />
                Mở rộng
              </>
            )}
          </button>
        </div>

        {/* CÁC BỘ LỌC MỞ RỘNG */}
        {isFilterExpanded && (
          <>
            {/* HÀNG 2: 5 BỘ LỌC NHIỀU LỰA CHỌN */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <MultiSelect<FireSafetyApprovalStatus>
                value={approvalFilters}
                onChange={(value) => {
                  setApprovalFilters(value);
                  setPage(1);
                }}
                options={approvalOptions}
                placeholder="Thẩm duyệt, nghiệm thu"
              />

              <MultiSelect<FacilityClassification>
                value={classificationFilters}
                onChange={(value) => {
                  setClassificationFilters(value);
                  setPage(1);
                }}
                options={classificationOptions}
                placeholder="Phân loại cơ sở"
              />

              <MultiSelect<'true' | 'false'>
                value={insuranceFilters}
                onChange={(value) => {
                  setInsuranceFilters(value);
                  setPage(1);
                }}
                options={insuranceOptions}
                placeholder="Bảo hiểm cháy, nổ bắt buộc"
              />

              <MultiSelect<string>
                value={fieldFilters}
                onChange={(value) => {
                  setFieldFilters(value);
                  setPage(1);
                }}
                options={fieldOptions}
                placeholder="Lĩnh vực"
              />

              <MultiSelect<string>
                value={industryFilters}
                onChange={(value) => {
                  setIndustryFilters(value);
                  setPage(1);
                }}
                options={industryOptions}
                placeholder="Ngành nghề"
              />
            </div>

            {/* HÀNG 3: ĐẾM KẾT QUẢ VÀ ĐẶT LẠI */}
            <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3">
              {/* Thông tin số lượng bên trái */}
              <div className="text-muted-foreground text-xs">
                Tìm thấy{' '}
                <span className="text-foreground font-semibold">
                  {/* {filteredFacilities.length} */}
                </span>{' '}
                cơ sở phù hợp
              </div>

              {/* Cụm nút hành động bên phải */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  title="Đặt lại tất cả bộ lọc"
                  className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition active:scale-95"
                >
                  <RotateCcw size={15} />
                  <span>Đặt lại bộ lọc</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    if (selectedBatchId) {
                      const data = await handleSearchAll(
                        1,
                        pageSize,
                        selectedBatchId,
                      );
                      setFacilities(data.facilityList);
                      setTotalItems(data.totalItems);
                    }
                  }}
                  title="Tìm kiếm"
                  className="border-primary/40 bg-background text-primary hover:border-primary hover:bg-primary/5 focus-visible:ring-primary/30 inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium shadow-sm transition-all duration-200 hover:cursor-pointer focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
                >
                  <Search size={16} strokeWidth={2} />
                  <span>Tìm kiếm</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* DATA TABLE */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <DataTable
          columns={getAllFacilityColumns({
            onView: (facilityId) => {
              setSelectedFacilityId(facilityId);
              setViewOpen(true);
            },
          })}
          data={facilities}
          getRowId={(row) => row.id}
          onRowDoubleClick={(facility) => {
            setSelectedFacilityId(facility.id);
            setViewOpen(true);
          }}
          loading={false}
          emptyMessage="Không tìm thấy cơ sở phù hợp với điều kiện tìm kiếm"
          pagination={{
            page,
            pageSize,
            totalItems: totalItems,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          }}
        />
        <ViewFacilityModal
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          facilityId={selectedFacilityId}
          batchId={selectedBatchId ?? ''}
        />
      </div>
    </div>
  );
}

// ======================================================
// STATISTIC CARD
// ======================================================
