import config from "../config";

export default {
  id: `${config?.slugs?.plural}-list`,
  pageTitle: config?.entityNames?.plural,
  breadcrumbs: [
    {
      path: "/quick-setup",
      title: "Home",
    },
    {
      path: "",
      title: config?.entityNames?.plural,
    },
  ],
  columns: [
    {
      title: "Document No",
      dataIndex: "document_no",
      selectable: true,
      sorter: (a, b) => a?.document_no?.localeCompare(b?.document_no),
    },
    // {
    //   title: "Name",
    //   dataIndex: "name",
    //   selectable: true,
    //   sorter: (a, b) => a?.name?.localeCompare(b?.name),
    // },
    {
      title: "Employee",
      dataIndex: "employee",
      selectable: true,
      filterable: true,
      references: {
        fieldName: (record) => `${record?.first_name} ${record?.last_name}`,
      },
    },
    {
      title: "Document",
      dataIndex: "document",
      selectable: true,
      filterable: true,
      references: {
        fieldName: "name",
      },
    },
  ],
  ...config,
};
