import dayjs from "dayjs";

export type LogResult = "成功" | "失败";

type Operation = {
  key: string;
  time: string;
  user: string;
  ip: string;
  result: LogResult;
};

type FormChange = {
  eventType: "新增" | "修改" | "删除";
  changeDetail: string;
};

type FormAdminLog = Operation & {
  tableName: string;
  changes: FormChange[];
};

export type DataTableLogRecord = Operation & {
  action: FormChange["eventType"];
  target: string;
  detail: string;
};

// 一次表单发布可以包含多个事件，日志列表按事件逐条展示和分页。
export function mapFormAdminLogs(logs: FormAdminLog[]): DataTableLogRecord[] {
  return logs.flatMap(({ tableName, changes, ...operation }) =>
    changes.map(({ eventType, changeDetail }, index) => ({
      ...operation,
      key: `${operation.key}-${index}`,
      action: eventType,
      target: tableName,
      detail: changeDetail,
    })),
  );
}

const operators = ["魏芳", "李娜", "陈杰", "刘洋", "周涛", "吴静", "郑凯", "孙丽", "张伟", "赵敏"];

function sampleOperation(prefix: string, index: number): Operation {
  const operator = index % operators.length;
  return {
    key: `${prefix}-${index}`,
    time: dayjs("2026-12-11 16:38:36").subtract(index * 97, "minute").format("YYYY-MM-DD HH:mm:ss"),
    user: operators[operator],
    ip: `192.0.2.${18 + operator}`,
    result: "成功",
  };
}

const tableFields = [
  ["用户信息表", "手机号", "工号"],
  ["客户表", "客户等级", "客户编码"],
  ["组织部门表", "部门名称", "部门编码"],
  ["课程信息表", "学分", "课程编号"],
  ["岗位表", "职级", "岗位编号"],
  ["物料表", "规格型号", "物料编码"],
  ["供应商表", "联系人", "供应商编号"],
  ["宿舍分配表", "床位号", "房间编号"],
  ["教职工基本信息表", "入职日期", "职工编号"],
  ["图书借阅记录表", "应还日期", "借阅编号"],
];

// 模拟「表单高级设置 / 管理员操作日志」中的发布记录。
const formAdminLogs: FormAdminLog[] = tableFields.flatMap(([tableName, field, code], index) => {
  const hasEmptyFields = index % 4 === 1;
  const entry = (offset: number, changes: FormChange[], result: LogResult = "成功"): FormAdminLog => ({
    ...sampleOperation("table", index * 4 + offset),
    tableName,
    changes,
    result,
  });
  return [
    entry(0, index % 2 === 0 ? [
      { eventType: "修改", changeDetail: `[导入]按钮字段导入设置由[全部字段]改为[${code}、${field}]` },
      { eventType: "新增", changeDetail: "新增了[卡片布局]布局" },
    ] : [
      { eventType: "新增", changeDetail: `新增了按[${field}]筛选的条件` },
      { eventType: "修改", changeDetail: `将[${code}]设为列表首列` },
    ]),
    entry(1, [{ eventType: "删除", changeDetail: `删除了[${field}]字段的默认值` }]),
    entry(2, [{
      eventType: "修改",
      changeDetail: hasEmptyFields ? `[${field}]存在空值，未能改为必填` : `将[${field}]字段由非必填改为必填`,
    }], hasEmptyFields ? "失败" : "成功"),
    entry(3, [
      { eventType: "新增", changeDetail: `为[${code}]新增了唯一索引` },
      { eventType: "修改", changeDetail: `将列表默认排序改为按[${code}]升序排列` },
    ]),
  ];
});

export const dataTableLogRows = mapFormAdminLogs(formAdminLogs);

type AuthorizationChange = {
  action: "应用注册" | "关联业务表" | "授权" | "基础数据中心授权";
  recipients: string[];
  target: string;
  detail: string;
};

export type AuthorizationLogRecord = Operation & AuthorizationChange;

function registration(app: string, detail: string): AuthorizationChange {
  return { action: "应用注册", recipients: [app], target: "--", detail };
}

function association(app: string, type: "表单" | "审批", table: string, change: "新增" | "取消"): AuthorizationChange {
  return {
    action: "关联业务表", recipients: [app],
    target: `${type}-业务表-${table}`,
    detail: `${change}了${table}关联关系`,
  };
}

function grant(app: string, target: string, detail: string): AuthorizationChange {
  return { action: "授权", recipients: [app], target, detail };
}

function centerGrant(roles: string[], tables: string[], change: "新增" | "删除"): AuthorizationChange {
  const target = tables.join("，");
  return {
    action: "基础数据中心授权", recipients: roles, target,
    detail: `${change}了${roles.join("，")}角色的${target}权限`,
  };
}

const filterChanges = ["更新", "查询", "删除"].flatMap((operation) =>
  ["删除", "修改", "新增"].map((change) => grant("资产设备", "固定资产台账表", `${change}了${operation}数据的过滤条件`)),
);

const authorizationChanges: AuthorizationChange[] = [
  registration("校园门户", "注册新应用校园门户"),
  association("毕业离校", "表单", "学生基本信息表", "新增"),
  grant("教务系统", "课程信息表", "新增了查询数据的权限"),
  centerGrant(["教务管理员", "院系管理员"], ["课程信息表", "成绩记录表"], "新增"),
  registration("教务系统", "启用了 API-0003 学生信息查询"),
  association("教务系统", "审批", "调课申请审批", "取消"),
  grant("人事系统", "用户信息表", "取消了更新数据的手机号的权限"),
  grant("日程", "通知", "新增了发通知的权限"),
  grant("移动校园", "日程管理", "取消了创建日程的权限"),
  centerGrant(["人事管理员"], ["岗位表"], "删除"),
  ...filterChanges,
  registration("日程管理", "更新了校历名称为日程管理"),
  registration("财务缴费", "更新了财务缴费状态为“上架”"),
  registration("资产设备", "更新了资产设备状态为“下架”"),
  registration("图书馆", "更新了图书馆是否对外提供接口为“是”"),
  registration("宿舍管理", "更新了宿舍管理是否对外提供接口为“否”"),
  registration("图书馆", "新增了 API-0004 图书续借"),
  registration("教务系统", "删除了 API-0013 历史课表查询"),
  registration("图书馆", "停用了 API-0001 图书检索"),
  registration("教务系统", "更新了 API-0004 学生选课名称"),
  registration("教务系统", "更新了 API-0002 课程列表调用方式"),
  registration("图书馆", "更新了 API-0002 借阅记录查询 URL地址"),
  registration("教务系统", "更新了 API-0005 课表查询接口文档"),
  association("科研管理", "审批", "设备借用审批", "新增"),
  association("人事系统", "表单", "人事考勤记录表", "取消"),
  grant("毕业离校", "通知", "取消了发通知的权限"),
  grant("校园门户", "日程管理", "新增了查询日程列表的权限"),
  grant("图书馆", "校园卡", "新增了查询人员信息的权限"),
  grant("移动校园", "教务系统", "取消了成绩查询的权限"),
  centerGrant(["数据管理员", "审计员"], ["用户信息表", "岗位表"], "删除"),
  centerGrant(["资产管理员"], ["固定资产台账表"], "新增"),
  ...["新增", "更新", "删除", "查询"].flatMap((operation) => [
    grant("人事系统", "教职工基本信息表", `新增了${operation}数据的权限`),
    grant("教务系统", "学生基本信息表", `取消了${operation}数据的权限`),
  ]),
  ...["新增", "更新", "查询"].flatMap((operation) => [
    grant("人事系统", "教职工基本信息表", `新增了${operation}数据的工号的权限`),
    grant("人事系统", "教职工基本信息表", `取消了${operation}数据的手机号的权限`),
    grant("教务系统", "学生基本信息表", `新增了${operation}数据的学号的权限`),
    grant("教务系统", "学生基本信息表", `取消了${operation}数据的身份证号的权限`),
  ]),
  registration("移动校园", "注册新应用移动校园"),
];

export const authorizationLogRows: AuthorizationLogRecord[] = authorizationChanges.map((change, index) => ({
  ...sampleOperation("auth", index),
  ...change,
}));
