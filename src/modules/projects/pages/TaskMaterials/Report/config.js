import config from "../config";
import moment from "moment";
import { Tag } from "antd";

const DATE_TIME_FORMAT = "YYYY-MM-DDTHH:mm:ss[Z]";

const commify = (x) => {
  return x?.toString()?.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export default {
  id: `${config?.slugs?.plural}-list`,
  pageTitle: `${config?.entityNames?.plural} Report`,
  code: "TASK_MATERIALS",
  breadcrumbs: [
    {
      path: "/quick-projects/dashboard",
      title: "Home",
    },
    {
      path: `/quick-projects/reports`,
      title: "Reports",
    },
    {
      path: "",
      title: `${config?.entityNames?.plural} Report`,
    },
  ],
  columns: [
    {
      title: "Project Name",
      dataIndex: "task",
      selectable: true,
      render: (text) => (
        <span>
          {text?.attributes?.project?.data?.attributes?.name}
        </span>
      ),
    },
    {
      title: "Task",
      dataIndex: "task",
      selectable: true,
      references: {
        fieldName: "name",
      },
      width: 200,
    },
    {
      title: "Material Group",
      dataIndex: "material_group",
      selectable: true,
      references: {
        fieldName: "name",
      },
    },
    {
      title: "Material Item",
      dataIndex: "material_item",
      selectable: true,
      references: {
        fieldName: "name",
      },
    },
    // {
    //   title: "Material Unit",
    //   dataIndex: "material_unit",
    //   selectable: true,
    //   references: {
    //     fieldName: "name",
    //   },
    // },
    {
      title: "Estimated Budget",
      dataIndex: "task",
      selectable: true,
      render: (text) => (
        <span>
          {text?.attributes?.estimated_budget}
        </span>
      ),
    },
    {
      title: "Actual Budget",
      dataIndex: "task",
      selectable: true,
      render: (text) => (
        <span>
          {text?.attributes?.sanctioned_budget}
        </span>
      ),
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      selectable: true,
      render: (text) => commify(text || 0),
      sorter: (a, b) => a?.quantity - b?.quantity,
    },
    {
      title: "Amount",
      dataIndex: "amount",
      selectable: true,
      render: (text) => commify(text || 0),
      sorter: (a, b) => a?.amount - b?.amount,
    },
    {
      title: "Status",
      dataIndex: "status",
      selectable: true,
      render: (text) => <Tag>{text}</Tag>,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      selectable: true,
      sorter: (a, b) =>
        moment(a.createdAt, DATE_TIME_FORMAT).unix() -
        moment(b.createdAt, DATE_TIME_FORMAT).unix(),
      render: (text) => (
        <span>
          {moment(text, DATE_TIME_FORMAT).format("DD-MM-YYYY")}
        </span>
      ),
      width: 120,
    },
  ],
  ...config,
};
