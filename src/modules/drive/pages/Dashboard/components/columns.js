import moment from "moment";
import { Link } from "react-router-dom";
import { FiExternalLink } from "react-icons/fi";
import { Button } from "antd";

export const AttendanceColumns = [
  {
    title: "ID",
    dataIndex: "id",
  },
  {
    title: "Employee",
    dataIndex: "employee_name",
  },
  {
    title: "Attendance Type",
    dataIndex: "attendance_type",
  },
  {
    title: "Date/ Time",
    dataIndex: "started_at",
    render: (text) => <span>{moment(text).format("DD-MM-YYYY, HH:mm")}</span>,
  },
  {
    title: "Details",
    dataIndex: "id",
    render: (text) => (
      <Link to={`/quick-teams/attendances`}>
        <Button icon={<FiExternalLink style={{ margin: "0 auto" }} />}></Button>
      </Link>
    ),
  },
];
