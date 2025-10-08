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
    title: "Task",
    dataIndex: "Task",
    key: "Task",
    // render: (text) => <a>{text}</a>,
  },
  {
    title: "Start Date",
    dataIndex: "SDate",
    key: "SDate",
    //   render: (text) => <a>{text}</a>,
  },
  {
    title: "End Date",
    dataIndex: "EDate",
    key: "EDate",
    //   render: (text) => <a>{text}</a>,
  },
  {
    title: "Status",
    dataIndex: "Status",
    key: "Status",
  },
];
const data = [
  {
    key: "1",
    SerialNo: "1",
    SDate: "jan 12 ",
    Task: "Develop the ui and test",
    EDate: "jan 12 ",
    Status: "pending",
  },
  {
    key: "2",
    SerialNo: "2",
    SDate: "jan 12 ",
    Task: "Develop the ui ",
    EDate: "jan 12 ",
    Status: "pending",
  },
  {
    key: "3",
    SerialNo: "3",
    SDate: "jan 12" ,
    Task: "Develop the code",
    EDate: "jan 12 ",
    Status: "pending",
  },
  {
    key: "4",
    SerialNo: "4",
    SDate: "jan 12 ",
    EDate: "jan 12 ",
    Task: "Develop the ui and test",

    Status: "pending",
  },
];
const Task = () => {
  return (
    <>
      <div>
        <div
          style={{
            padding: " 10px 15px ",
            borderBottom: " 1px solid #cf6c58",
            overflow: "auto"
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
            Task List
          </p>
        </div>
        <Table columns={columns} dataSource={data} pagination={false} />
      </div>
    </>
  );
};
export default Task;
