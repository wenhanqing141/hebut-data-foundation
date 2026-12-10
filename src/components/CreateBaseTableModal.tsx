import { Button, Empty, Input, message, Modal, Tabs } from "antd";
import { Check, CheckOne, Close, Copy, DocAdd, FileExcel, Info, Message, Search } from "@icon-park/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { OverflowTooltip } from "./OverflowTooltip";

type ApplicationType = "form" | "approval" | "base-table";

type ExistingApplication = {
  key: string;
  name: string;
  type: ApplicationType;
};

type CreateBaseTableModalProps = {
  open: boolean;
  baseTables: { key: string; title: string }[];
  onCancel: () => void;
  onCreate: () => void;
};

const applicationTabs = [
  { key: "form", label: "表单" },
  { key: "approval", label: "审批" },
  { key: "base-table", label: "基础数据表" },
];

const existingApplications: ExistingApplication[] = [
  ...[
    "未命名表单1",
    "测试推送提醒被复制后提醒人的设置如何处理的",
    "全字段-目标表",
    "人员管理表",
    "人员信息管理表",
    "征集相关接口",
    "演示版-人员管理",
    "全字段-触发表",
    "学生信息登记表",
    "课程信息登记表",
  ].map((name, index) => ({ key: `form-${index}`, name, type: "form" as const })),
  ...["学生请假审批", "教职工请假审批", "用印申请审批", "场地使用审批"].map((name, index) => ({
    key: `approval-${index}`, name, type: "approval" as const,
  })),
];

const creationMethods = [
  { key: "new", label: "新建表单", icon: DocAdd },
  { key: "ai", label: "AI对话创建表单", icon: Message },
  { key: "excel", label: "从Excel创建表单", icon: FileExcel },
  { key: "copy", label: "复制已存在应用", icon: Copy },
];

export function CreateBaseTableModal({ open, baseTables, onCancel, onCreate }: CreateBaseTableModalProps) {
  const [step, setStep] = useState<"method" | "application">("method");
  const [applicationType, setApplicationType] = useState<ApplicationType>("form");
  const [keyword, setKeyword] = useState("");
  const [selectedKey, setSelectedKey] = useState<string>();
  const applicationListRef = useRef<HTMLUListElement>(null);
  const [listScrollbar, setListScrollbar] = useState({ trackHeight: 0, thumbHeight: 0, thumbOffset: 0 });
  const scrollbarDragRef = useRef<{
    pointerId: number;
    startY: number;
    startScrollTop: number;
    maxThumbOffset: number;
    scrollableHeight: number;
  } | null>(null);
  const applications: ExistingApplication[] = [
    ...existingApplications,
    ...baseTables.map((table) => ({ key: `base-table-${table.key}`, name: table.title, type: "base-table" as const })),
  ];
  const visibleApplications = applications.filter((application) =>
    application.type === applicationType && application.name.toLocaleLowerCase().includes(keyword.trim().toLocaleLowerCase()),
  );
  const selectedApplication = visibleApplications.find((application) => application.key === selectedKey);

  useLayoutEffect(() => {
    if (!open || step !== "application") return;

    let frameId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let activeList: HTMLUListElement | null = null;
    let updateScrollbar: (() => void) | null = null;
    const setupScrollbar = () => {
      const list = applicationListRef.current;
      if (!list) {
        frameId = window.requestAnimationFrame(setupScrollbar);
        return;
      }

      list.scrollTop = 0;
      const update = () => {
        const trackHeight = Math.max(0, list.clientHeight - 8);
        const scrollableHeight = list.scrollHeight - list.clientHeight;
        if (trackHeight <= 0 || scrollableHeight <= 0) {
          setListScrollbar({ trackHeight, thumbHeight: 0, thumbOffset: 0 });
          return;
        }
        const thumbHeight = Math.min(trackHeight, Math.max(24, trackHeight * list.clientHeight / list.scrollHeight));
        const maxThumbOffset = Math.max(0, trackHeight - thumbHeight);
        const scrollRatio = Math.min(1, Math.max(0, list.scrollTop / scrollableHeight));
        setListScrollbar({ trackHeight, thumbHeight, thumbOffset: maxThumbOffset * scrollRatio });
      };

      activeList = list;
      updateScrollbar = update;
      list.addEventListener("scroll", update, { passive: true });
      update();
      resizeObserver = new ResizeObserver(update);
      resizeObserver.observe(list);
    };

    frameId = window.requestAnimationFrame(setupScrollbar);
    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      if (activeList && updateScrollbar) activeList.removeEventListener("scroll", updateScrollbar);
      scrollbarDragRef.current = null;
    };
  }, [open, step, applicationType, keyword, visibleApplications.length]);

  const handleScrollbarPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const list = applicationListRef.current;
    const maxThumbOffset = listScrollbar.trackHeight - listScrollbar.thumbHeight;
    const scrollableHeight = list ? list.scrollHeight - list.clientHeight : 0;
    if (!list || maxThumbOffset <= 0 || scrollableHeight <= 0) return;

    event.preventDefault();
    scrollbarDragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startScrollTop: list.scrollTop,
      maxThumbOffset,
      scrollableHeight,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleScrollbarPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const list = applicationListRef.current;
    const drag = scrollbarDragRef.current;
    if (!list || !drag || drag.pointerId !== event.pointerId) return;
    list.scrollTop = drag.startScrollTop + ((event.clientY - drag.startY) / drag.maxThumbOffset) * drag.scrollableHeight;
  };
  const endScrollbarDrag = () => { scrollbarDragRef.current = null; };

  const close = () => {
    onCancel();
    setStep("method");
  };
  const create = () => {
    close();
    onCreate();
  };
  const chooseMethod = (key: string, label: string) => {
    if (key === "new") {
      create();
    } else if (key === "copy") {
      setApplicationType("form");
      setKeyword("");
      setSelectedKey(undefined);
      setStep("application");
    } else {
      message.info({
        content: label,
        icon: <Info size={16} fill="var(--color-info)" style={{ verticalAlign: "-3px", marginInlineEnd: 8 }} />,
      });
    }
  };

  return (
    <>
      <Modal
        open={open && step === "method"}
        title="创建基础表"
        width={520}
        centered
        closeIcon={<Close size={20} />}
        footer={null}
        onCancel={close}
      >
        <div className="base-table-creation-methods">
          {creationMethods.map(({ key, label, icon: Icon }) => (
            <Button key={key} className="base-table-creation-card" block onClick={() => chooseMethod(key, label)}>
              <span className="base-table-creation-icon" aria-hidden="true">
                <Icon size={32} theme="multi-color" fill={["#ffffff", "#ffffff", "var(--color-brand)", "#ffffff"]} strokeWidth={3} />
              </span>
              <span className="base-table-creation-label">{label}</span>
            </Button>
          ))}
        </div>
      </Modal>
      <Modal
        open={open && step === "application"}
        title="选择已有应用"
        width={560}
        centered
        className="existing-application-modal"
        closeIcon={<Close size={20} />}
        onCancel={close}
        onOk={() => {
          if (!selectedApplication) return;
          create();
          message.success({
            content: `已选择应用：${selectedApplication.name}`,
            icon: <CheckOne size={16} fill="var(--color-success)" style={{ verticalAlign: "-3px", marginInlineEnd: 8 }} />,
          });
        }}
        okText="确定"
        cancelText="取消"
        okButtonProps={{ disabled: !selectedApplication }}
      >
        <div className="existing-application-search">
          <Input
            className="association-search-input"
            aria-label="搜索已有应用"
            placeholder="请输入名称搜索"
            prefix={<Search size={16} />}
            allowClear={{ clearIcon: <Close size={12} /> }}
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setSelectedKey(undefined);
            }}
          />
        </div>
        <div className="existing-application-picker">
          <Tabs
            className="association-primary-tabs existing-application-tabs"
            activeKey={applicationType}
            items={applicationTabs}
            onChange={(key) => {
              setApplicationType(key as ApplicationType);
              setSelectedKey(undefined);
            }}
          />
          <div className="existing-application-list-shell">
            <ul ref={applicationListRef} className="existing-application-list" aria-label={`${applicationTabs.find((tab) => tab.key === applicationType)?.label}应用列表`}>
              {visibleApplications.length ? visibleApplications.map((application) => (
                <li key={application.key}>
                  <Button
                    type="text"
                    block
                    className={`existing-application-option${selectedKey === application.key ? " is-selected" : ""}`}
                    aria-pressed={selectedKey === application.key}
                    onClick={() => setSelectedKey(application.key)}
                  >
                    <OverflowTooltip title={application.name} className="existing-application-name">{application.name}</OverflowTooltip>
                    <span className="existing-application-check" aria-hidden="true">
                      {selectedKey === application.key && <Check size={16} />}
                    </span>
                  </Button>
                </li>
              )) : <li className="existing-application-empty"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无符合条件的应用" /></li>}
            </ul>
            {listScrollbar.thumbHeight > 0 && (
              <div
                className="role-floating-scrollbar"
                style={{ top: 4, right: 4, height: listScrollbar.trackHeight }}
                aria-hidden="true"
              >
                <div
                  className="role-floating-scrollbar-thumb"
                  style={{ height: listScrollbar.thumbHeight, transform: `translateY(${listScrollbar.thumbOffset}px)` }}
                  onPointerDown={handleScrollbarPointerDown}
                  onPointerMove={handleScrollbarPointerMove}
                  onPointerUp={endScrollbarDrag}
                  onPointerCancel={endScrollbarDrag}
                  onLostPointerCapture={endScrollbarDrag}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
