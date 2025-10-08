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
    title: "Events No.",
    dataIndex: "EventNo",
    key: "EventNo",
    // render: (text) => <a>{text}</a>,
  },
  {
    title: "Events Date/time",
    dataIndex: "DT",
    key: "DT",
    //   render: (text) => <a>{text}</a>,
  },
  {
    title: "Message",
    dataIndex: "message",
    key: "message",
  },
];
const data = [
  {
    key: "1",
    SerialNo: "1",
    DT: "jan 12 /mrng 6 clock",
    EventNo: "UH12YH%6",

    message: "call to hrg",
  },
  {
    key: "2",
    SerialNo: "2",
    DT: "jan 12 /mrng 6 clock",
    EventNo: "UH12YH%6446",

    message: "call to hrgger",
  },
  {
    key: "3",
    SerialNo: "3",
    DT: "jan 12 /mrng 6 clock",
    EventNo: "UH12YH%6hbvcxs",

    message: "call to hrgrn",
  },
  {
    key: "4",
    SerialNo: "4",
    DT: "jan 12 /mrng 6 clock",
    EventNo: "UH12YH%6",

    message: "call to hr",
  },
];
const Events = () => {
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
            Events
          </p>
        </div>
        <Table style={{overflow:"auto"}} columns={columns} dataSource={data} pagination={false} />
      </div>
    </>
  );
};
export default Events;
