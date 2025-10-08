import config from "../config";
import moment from "moment";

export default {
  id: `${config?.slugs?.plural}-list`,
  pageTitle: `${config?.entityNames?.plural} Report`,
  code: "RFIS",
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
      title: "RFI Number",
      dataIndex: "rfi_number",
      selectable: true,
    },
    {
      title: "Project",
      dataIndex: "project",
      selectable: true,
      references: {
        fieldName: "name",
      },
      
    },
    {
      title: "Description of Task",
      dataIndex: "task_description",
      selectable: true,
      references: {
        fieldName: "task_description",
      },
    },
    {
      title: "Assigned To",
      dataIndex: "employee",
      selectable: true,
    },
    {
      title: "Inspection Date",
      dataIndex: "inspection_date",
      selectable: true,
      render: (value) => {
        return moment(value).format("DD/MM/YYYY");
      },
    },
    {
      title: "Submission Date",
      dataIndex: "submission_date",
      selectable: true,
      render: (value) => {
        return moment(value).format("DD/MM/YYYY");
      },
    },
    {
      title: "Structure ID",
      dataIndex: "structure_id",
      selectable: true,
    },
    {
      title: "Contractor Name",
      dataIndex: "company_name",
      selectable: true,
    },
  ],
  ...config,
};