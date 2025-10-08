import React from "react";
import { Space, Table, Tag } from "antd";

const columns = [
  {
    title: "Sr.",
    dataIndex: "SerialNo",
    key: "SerialNo",
    // render: (text) => <a>{text}</a>,
  },
  {
    title: "Meeting No.",
    dataIndex: "MeetingNo",
    key: "MeetingNo",
    // render: (text) => <a>{text}</a>,
  },
  {
    title: "Schedule Date/time",
    dataIndex: "DT",
    key: "DT",
    //   render: (text) => <a>{text}</a>,
  },
  {
    title: "Agenda",
    dataIndex: "agenda",
    key: "agenda",
  },
];
const data = [
  {
    key: "1",
    SerialNo: "1",
    DT: "jan 12 /mrng 6 clock",
    MeetingNo: "12345",

    agenda: "meeting",
  },
  {
    key: "2",
    SerialNo: "2",
    DT: "jan 12 /mrng 6 clock",
    MeetingNo: "cd444446",

    agenda: "meetingger",
  },
  {
    key: "3",
    SerialNo: "3",
    DT: "jan 12 /mrng 6 clock",
    MeetingNo: "5678uhbvcxs",

    agenda: "meetingrn",
  },
  {
    key: "4",
    SerialNo: "4",
    DT: "jan 12 /mrng 6 clock",
    MeetingNo: "23456",

    agenda: "intern",
  },
];
const Meetings = () => {
  return (
    <>
      <div>
        <div
          style={{
            padding: "1rem",
            borderBottom: " 1px solid #cf6c58",
          }}
        >
          <p
            style={{
              color: " #cf6c58 ",
              fontSize: " 1.2rem",
              margin: "0rem",
              fontWeight: "500",
            }}
          >
            Meetings
          </p>
        </div>
        <Table style={{overflow:"auto"}} columns={columns} dataSource={data} pagination={false} />
      </div>
    </>
  );
};
export default Meetings;
