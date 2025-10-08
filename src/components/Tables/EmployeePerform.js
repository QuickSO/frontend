import React from "react";
import { Space, Table, Tag } from "antd";

const columns = [
  {
    title: "Emp No",
    dataIndex: "EmployeeNum",
    key: "EmployeeNum",
    // render: (text) => <a>{text}</a>,
  },
  {
    title: "Name",
    dataIndex: "name",
    key: "name",
    //   render: (text) => <a>{text}</a>,
  },
  {
    title: "Designation",
    dataIndex: "designation",
    key: "designation",
  },

  {
    title: "Performance",
    key: "performance",
    dataIndex: "performance",
    render: (_, { performance }) => (
      <>
        {performance.map((tag) => {
          let color = tag.length > 5 ? "geekblue" : "green";

          if (tag === "NA") {
            color = "volcano";
          }

          return (
            <Tag color={color} key={tag}>
              {tag.toUpperCase()}
            </Tag>
          );
        })}
      </>
    ),
  },
];
const data = [
  {
    key: "1",
    EmployeeNum: "1",
    name: "John Brown",

    designation: "head",
    performance: ["nice", "developer"],
  },
  {
    key: "2",
    EmployeeNum: "2",
    name: "Jim Green",

    designation: "manager",
    performance: ["NA"],
  },
  {
    key: "3",
    EmployeeNum: "3",
    name: "Joe Black",

    designation: "intern",
    performance: ["cool", "teacher"],
  },
  {
    key: "4",
    EmployeeNum: "4",
    name: "john Black",

    designation: "intern",
    performance: ["NA"],
  },
];
const EmployeePerform = () => {
  return (
    <>
      <div
        style={{
          padding: "1rem",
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
          Employee Performance
        </p>
      </div>
      <Table style={{overflow:"auto", padding: 3}} columns={columns} dataSource={data} pagination={false} />
    </>
  );
};
export default EmployeePerform;
