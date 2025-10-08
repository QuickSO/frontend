import config from "../config";
import moment from "moment";

export default {
  id: `${config.slugs.plural}-report`,
  pageTitle: `${config.entityNames.plural} Report`,
  code: "NEWFORM",
  breadcrumbs: [
    { path: "/quick-projects/dashboard", title: "Home" },
    { path: "/quick-projects/reports", title: "Reports" },
    { path: "", title: `${config.entityNames.plural} Report` },
  ],
  columns: [
    { title: "Form Title", dataIndex: "form_title", selectable: true },
    {
      title: "Created Date",
      dataIndex: "created_date",
      render: (v) => (v ? moment(v).format("DD/MM/YYYY") : "-"),
    },
    { title: "Description", dataIndex: "description", selectable: true },
  ],
  ...config,
};
