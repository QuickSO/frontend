import config from "../config";

export default {
  id: `${config?.slugs?.plural}-list`,
  pageTitle: config?.entityNames?.plural,
  breadcrumbs: [
    {
      path: "/quick-projects/dashboard",
      title: "Home",
    },
    {
      path: "",
      title: config?.entityNames?.plural,
    },
  ],
  columns: [
    {
      title: "Task",
      dataIndex: "task",
      selectable: true,
      references: {
        fieldName: "name",
      },
    },
    {
      title: "Project",
      dataIndex: "task",
      selectable: true,
      render: (text) => <p>{text?.data?.attributes?.project?.data?.attributes?.name}</p>
    },
    {
      title: "Labour",
      dataIndex: "labour",
      selectable: true,
      sorter: (a, b) => a?.labour?.localeCompare(b?.labour),
    },
    {
      title: "Manpower Type",
      dataIndex: "manpower_type",
      selectable: true,
      references: {
        fieldName: "name",
      },
    },
  ],
  ...config,
};
