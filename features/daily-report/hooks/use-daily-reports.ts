'use client';

import { useMemo, useState } from 'react';
import {
  createInitialForm,
  createReport,
  filterReports,
  getToday,
  initialReports,
  summarizeReports,
  type DailyReport,
  type ReportFormData,
} from '@/features/daily-report/daily-report-data';

export function useDailyReports() {
  const [reports, setReports] = useState<DailyReport[]>(initialReports);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');

  const [searchKey, setSearchKey] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ReportFormData>(createInitialForm);

  // ======================================================
  // FILTER
  // ======================================================

  const handleFilter = () => {
    if (startDate && endDate && startDate > endDate) {
      return;
    }

    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  };

  const handleToday = () => {
    const today = getToday();

    setStartDate(today);
    setEndDate(today);
    setAppliedStartDate(today);
    setAppliedEndDate(today);
  };

  const handleResetFilter = () => {
    setStartDate('');
    setEndDate('');
    setAppliedStartDate('');
    setAppliedEndDate('');
    setSearchKey('');
  };

  // ======================================================
  // FILTERED DATA
  // ======================================================

  const filteredReports = useMemo(
    () => filterReports(reports, appliedStartDate, appliedEndDate, searchKey),
    [reports, appliedStartDate, appliedEndDate, searchKey],
  );

  const statistics = useMemo(
    () => summarizeReports(filteredReports),
    [filteredReports],
  );

  const handleOpenModal = () => {
    setFormData(createInitialForm());
    setIsModalOpen(true);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      formData.hasPenalty &&
      (!formData.penaltyAmount || Number(formData.penaltyAmount) <= 0)
    ) {
      return;
    }

    const newReport = createReport(formData, crypto.randomUUID());

    setReports((previous) => [newReport, ...previous]);
    setIsModalOpen(false);
  };

  // ======================================================
  // RENDER
  // ======================================================

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    searchKey,
    setSearchKey,
    isModalOpen,
    setIsModalOpen,
    formData,
    setFormData,
    handleFilter,
    handleToday,
    handleResetFilter,
    filteredReports,
    statistics,
    handleOpenModal,
    handleSubmit,
  };
}
