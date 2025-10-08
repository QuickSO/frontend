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
    title: "Heading",
    dataIndex: "heading",
    key: "heading",
    // render: (text) => <a>{text}</a>,
  },

  {
    title: "Description",
    dataIndex: "description",
    key: "description",
  },
];
const data = [
  {
    key: "1",
    SerialNo: "1",
    heading: "heading",
    description: "call to hrg",
  },
  {
    key: "2",
    SerialNo: "2",
    heading: "UH1heading",
    description: "call to hrgger",
  },
  {
    key: "3",
    SerialNo: "3",
    heading: "UH12YHheading",
    description: "call to hrgrn",
  },
  {
    key: "4",
    SerialNo: "4",
    heading: "heading",
    description: "call to hr",
  },
];
const CheckList = () => {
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
            Calender To Do CheckList
          </p>
        </div>

        <Table style={{overflow:"auto"}} columns={columns} dataSource={data} pagination={false} />
      </div>
    </>
  );
};
export default CheckList;
