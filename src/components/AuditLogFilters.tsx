import { ArrowRight, Calendar, Clear, CloseOne, DoubleLeft, DoubleRight, Down, Left, Right, Search } from "@icon-park/react";
import { Button, DatePicker, Input, Select, Space, Tooltip } from "antd";
import zhCN from "antd/locale/zh_CN";
import dayjs from "dayjs";
import { useState } from "react";

type FilterField<Key extends string> = {
  name: Key;
  label: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  searchable?: boolean;
};

export function useAuditSearch<Key extends string>(defaults: Record<Key, string>) {
  const initial = { ...defaults, from: "", to: "" };
  const [filters, setFilters] = useState(initial);
  const [appliedFilters, setAppliedFilters] = useState(initial);
  const [currentPage, setCurrentPage] = useState(1);

  const changeField = (name: Key, value: string) => setFilters((current) => ({ ...current, [name]: value }));
  const changeDates = (from: string, to: string) => setFilters((current) => ({ ...current, from, to }));
  const runSearch = () => {
    setAppliedFilters({ ...filters });
    setCurrentPage(1);
  };
  const clearSearch = () => {
    setFilters(initial);
    setAppliedFilters(initial);
    setCurrentPage(1);
  };

  return {
    appliedFilters,
    filterProps: {
      filters, changeField, changeDates, runSearch, clearSearch,
      hasAppliedFilters: Object.values(appliedFilters).some(Boolean),
    },
    pagination: { currentPage, onPageChange: setCurrentPage },
  };
}

type AuditLogFiltersProps<Key extends string> = ReturnType<typeof useAuditSearch<Key>>["filterProps"] & {
  dateLabel?: string;
  allowOpenRange?: boolean;
  fields: FilterField<Key>[];
};

export function AuditLogFilters<Key extends string>({
  filters, changeField, changeDates, runSearch, clearSearch, hasAppliedFilters,
  dateLabel = "操作时间", allowOpenRange = false, fields,
}: AuditLogFiltersProps<Key>) {
  const { from, to } = filters;
  return (
    <div className="prototype-table-filterbar audit-log-filterbar">
      <Space size={16} wrap>
        <label className="prototype-filter-item audit-date-filter">
          <span>{dateLabel}</span>
          <DatePicker.RangePicker
            value={from || to ? [from ? dayjs(from) : null, to ? dayjs(to) : null] : null}
            allowEmpty={[allowOpenRange, allowOpenRange]}
            locale={zhCN.DatePicker}
            placeholder={["开始日期", "结束日期"]}
            separator={<ArrowRight size={14} />}
            suffixIcon={<Calendar size={16} />}
            allowClear={{ clearIcon: <CloseOne size={14} /> }}
            prevIcon={<Left size={14} />}
            nextIcon={<Right size={14} />}
            superPrevIcon={<DoubleLeft size={14} />}
            superNextIcon={<DoubleRight size={14} />}
            onChange={(_, [start, end]) => changeDates(start, end)}
          />
        </label>
        {fields.map(({ name, label, placeholder, options, searchable }) => (
          <label key={name} className="prototype-filter-item">
            <span>{label}</span>
            {options ? (
              <Select
                value={filters[name] || undefined}
                placeholder={placeholder ?? "全部"}
                allowClear={{ clearIcon: <CloseOne size={14} /> }}
                showSearch={searchable ? { optionFilterProp: "label" } : false}
                suffixIcon={<Down size={16} />}
                options={options}
                onChange={(value) => changeField(name, value || "")}
              />
            ) : (
              <Input
                value={filters[name]}
                placeholder={placeholder ?? "请输入"}
                onChange={(event) => changeField(name, event.target.value)}
                onPressEnter={runSearch}
              />
            )}
          </label>
        ))}
        <Space size={8}>
          <Button type="primary" icon={<Search size={16} />} onClick={runSearch}>查询</Button>
          {hasAppliedFilters && (
            <Tooltip title="清空查询">
              <Button aria-label="清空查询" icon={<Clear size={16} />} onClick={clearSearch} />
            </Tooltip>
          )}
        </Space>
      </Space>
    </div>
  );
}
